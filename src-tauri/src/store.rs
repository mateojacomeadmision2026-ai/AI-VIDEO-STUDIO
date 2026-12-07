//! Persistencia local de CORPUS 3D sobre SQLite (rusqlite, SQLite empaquetado).
//!
//! * Migraciones versionadas con `PRAGMA user_version`: se aplican en orden y
//!   nunca destruyen datos existentes.
//! * La interfaz es deliberadamente pequeña: consultas parametrizadas que la capa
//!   de repositorio en TypeScript (`src/persistence/sqliteRepository.ts`) construye.

use rusqlite::{params_from_iter, types::ValueRef, Connection, OpenFlags};
use serde::{Deserialize, Serialize};
use serde_json::{Map, Number, Value};
use std::path::{Path, PathBuf};

/// Migraciones en orden. El índice + 1 es la versión de esquema resultante.
pub const MIGRATIONS: &[&str] = &[include_str!("../migrations/0001_initial.sql")];

#[derive(Debug)]
pub struct StoreError(pub String);

impl std::fmt::Display for StoreError {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        f.write_str(&self.0)
    }
}

impl From<rusqlite::Error> for StoreError {
    fn from(e: rusqlite::Error) -> Self {
        StoreError(format!("SQLite: {e}"))
    }
}

impl From<std::io::Error> for StoreError {
    fn from(e: std::io::Error) -> Self {
        StoreError(format!("E/S: {e}"))
    }
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ExecResult {
    pub changes: usize,
    pub last_insert_id: i64,
}

#[derive(Debug, Deserialize)]
pub struct Statement {
    pub sql: String,
    #[serde(default)]
    pub params: Vec<Value>,
}

pub struct Store {
    conn: Connection,
    path: PathBuf,
}

fn to_sql(v: &Value) -> rusqlite::types::Value {
    use rusqlite::types::Value as V;
    match v {
        Value::Null => V::Null,
        Value::Bool(b) => V::Integer(*b as i64),
        Value::Number(n) => {
            if let Some(i) = n.as_i64() {
                V::Integer(i)
            } else {
                V::Real(n.as_f64().unwrap_or(0.0))
            }
        }
        Value::String(s) => V::Text(s.clone()),
        other => V::Text(other.to_string()),
    }
}

impl Store {
    pub fn open(path: &Path) -> Result<Self, StoreError> {
        if let Some(dir) = path.parent() {
            std::fs::create_dir_all(dir)?;
        }
        let conn = Connection::open_with_flags(
            path,
            OpenFlags::SQLITE_OPEN_READ_WRITE | OpenFlags::SQLITE_OPEN_CREATE,
        )?;
        conn.pragma_update(None, "journal_mode", "WAL")?;
        conn.pragma_update(None, "foreign_keys", "ON")?;
        conn.pragma_update(None, "synchronous", "NORMAL")?;
        let mut s = Store { conn, path: path.to_path_buf() };
        s.migrate()?;
        Ok(s)
    }

    pub fn schema_version(&self) -> Result<i64, StoreError> {
        Ok(self.conn.query_row("PRAGMA user_version", [], |r| r.get(0))?)
    }

    fn migrate(&mut self) -> Result<(), StoreError> {
        let current = self.schema_version()? as usize;
        for (i, sql) in MIGRATIONS.iter().enumerate().skip(current) {
            let tx = self.conn.transaction()?;
            tx.execute_batch(sql)?;
            tx.pragma_update(None, "user_version", (i + 1) as i64)?;
            tx.commit()?;
        }
        Ok(())
    }

    pub fn query(&self, sql: &str, params: &[Value]) -> Result<Vec<Map<String, Value>>, StoreError> {
        let mut stmt = self.conn.prepare(sql)?;
        let cols: Vec<String> = stmt.column_names().map(|s| s.to_string()).collect();
        let mut rows = stmt.query(params_from_iter(params.iter().map(to_sql)))?;
        let mut out = Vec::new();
        while let Some(row) = rows.next()? {
            let mut m = Map::new();
            for (i, c) in cols.iter().enumerate() {
                let v = match row.get_ref(i)? {
                    ValueRef::Null => Value::Null,
                    ValueRef::Integer(n) => Value::Number(n.into()),
                    ValueRef::Real(f) => Number::from_f64(f).map(Value::Number).unwrap_or(Value::Null),
                    ValueRef::Text(t) => Value::String(String::from_utf8_lossy(t).into_owned()),
                    ValueRef::Blob(_) => Value::Null,
                };
                m.insert(c.clone(), v);
            }
            out.push(m);
        }
        Ok(out)
    }

    pub fn execute(&self, sql: &str, params: &[Value]) -> Result<ExecResult, StoreError> {
        let changes = self.conn.execute(sql, params_from_iter(params.iter().map(to_sql)))?;
        Ok(ExecResult { changes, last_insert_id: self.conn.last_insert_rowid() })
    }

    /// Ejecuta varias sentencias en una única transacción (todo o nada).
    pub fn batch(&mut self, statements: &[Statement]) -> Result<usize, StoreError> {
        let tx = self.conn.transaction()?;
        let mut total = 0;
        for s in statements {
            total += tx.execute(&s.sql, params_from_iter(s.params.iter().map(to_sql)))?;
        }
        tx.commit()?;
        Ok(total)
    }

    /// Copia de seguridad consistente mediante `VACUUM INTO`.
    pub fn backup_to(&self, dest: &Path) -> Result<(), StoreError> {
        if let Some(dir) = dest.parent() {
            std::fs::create_dir_all(dir)?;
        }
        if dest.exists() {
            std::fs::remove_file(dest)?;
        }
        self.conn.execute("VACUUM INTO ?1", [dest.to_string_lossy().to_string()])?;
        Ok(())
    }

    pub fn path(&self) -> &Path {
        &self.path
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use serde_json::json;

    #[test]
    fn migrates_and_persists_between_openings() {
        let dir = tempfile::tempdir().unwrap();
        let p = dir.path().join("corpus.sqlite");
        {
            let s = Store::open(&p).unwrap();
            assert_eq!(s.schema_version().unwrap() as usize, MIGRATIONS.len());
            s.execute(
                "INSERT INTO favorites(structure_id, created_at) VALUES (?1, ?2)",
                &[json!("FMA24474"), json!(1700000000000i64)],
            )
            .unwrap();
        }
        // Reapertura: no se vuelve a migrar y los datos siguen ahí
        let s = Store::open(&p).unwrap();
        let rows = s.query("SELECT structure_id FROM favorites", &[]).unwrap();
        assert_eq!(rows.len(), 1);
        assert_eq!(rows[0]["structure_id"], json!("FMA24474"));
    }

    #[test]
    fn batch_is_atomic() {
        let dir = tempfile::tempdir().unwrap();
        let mut s = Store::open(&dir.path().join("a.sqlite")).unwrap();
        let bad = vec![
            Statement { sql: "INSERT INTO favorites VALUES ('FMA1', 1)".into(), params: vec![] },
            Statement { sql: "INSERT INTO no_existe VALUES (1)".into(), params: vec![] },
        ];
        assert!(s.batch(&bad).is_err());
        let rows = s.query("SELECT * FROM favorites", &[]).unwrap();
        assert!(rows.is_empty(), "la transacción debe revertirse por completo");
    }

    #[test]
    fn types_roundtrip() {
        let dir = tempfile::tempdir().unwrap();
        let s = Store::open(&dir.path().join("b.sqlite")).unwrap();
        s.execute(
            "INSERT INTO srs_cards(structure_id, ease, interval, reps, lapses, due_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6)",
            &[json!("FMA7088"), json!(2.36), json!(6), json!(2), json!(0), json!(1700000000000i64)],
        )
        .unwrap();
        let r = &s.query("SELECT * FROM srs_cards", &[]).unwrap()[0];
        assert_eq!(r["ease"], json!(2.36));
        assert_eq!(r["interval"], json!(6));
        assert_eq!(r["last_at"], Value::Null);
    }

    #[test]
    fn backup_creates_readable_copy() {
        let dir = tempfile::tempdir().unwrap();
        let s = Store::open(&dir.path().join("c.sqlite")).unwrap();
        s.execute("INSERT INTO notes VALUES ('FMA9', 'nota', 1)", &[]).unwrap();
        let dest = dir.path().join("backups").join("copia.sqlite");
        s.backup_to(&dest).unwrap();
        let copy = Store::open(&dest).unwrap();
        assert_eq!(copy.query("SELECT body FROM notes", &[]).unwrap()[0]["body"], json!("nota"));
    }
}
