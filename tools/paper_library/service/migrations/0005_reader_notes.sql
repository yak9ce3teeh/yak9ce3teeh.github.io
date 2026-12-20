CREATE TABLE IF NOT EXISTS reader_notes (
 paper_id INTEGER NOT NULL REFERENCES papers(id) ON DELETE CASCADE,
 note_id TEXT NOT NULL,
 revision INTEGER NOT NULL,
 object_key TEXT,
 byte_size INTEGER NOT NULL,
 modified TEXT NOT NULL,
 count_delta INTEGER NOT NULL,
 PRIMARY KEY (paper_id,note_id)
);
