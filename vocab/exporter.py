"""
Import and export utilities for vocabulary data (CSV, JSON, and SQLite backup).
"""
from __future__ import annotations
import csv
import io
import json
import os
import sqlite3
from datetime import datetime, timezone
from typing import Any, Dict, List, Tuple
from vocab.db import Database


_CSV_FORMULA_PREFIXES = ("=", "+", "-", "@", "\t", "\r")


def _neutralize_csv_cell(value: Any) -> str:
    """Prefix leading formula characters so spreadsheets treat cells as text."""
    text = "" if value is None else str(value)
    if text and text[0] in _CSV_FORMULA_PREFIXES:
        return "'" + text
    return text


def _coerce_text(value: Any, field: str, *, required: bool = False, maximum: int = 10000) -> str:
    if value is None:
        if required:
            raise ValueError(f"{field.replace('_', ' ').title()} must be nonempty text (up to {maximum} characters).")
        return ""
    if not isinstance(value, str):
        raise ValueError(f"{field.replace('_', ' ').title()} must be text (up to {maximum} characters).")
    cleaned = value.strip()
    if len(cleaned) > maximum or (required and not cleaned):
        raise ValueError(
            f"{field.replace('_', ' ').title()} must be {'nonempty ' if required else ''}text (up to {maximum} characters)."
        )
    return cleaned


class DataExporter:
    @staticmethod
    def export_to_json(db: Database, filepath: str, group_id: int | None = None) -> int:
        """Exports groups and words to a JSON file."""
        groups = db.get_groups()
        if group_id is not None:
            groups = [g for g in groups if g.id == group_id]

        export_data = []
        total_words = 0

        for g in groups:
            words = db.get_words(group_id=g.id, limit=db.count_words(group_id=g.id))
            word_list = []
            for w in words:
                word_list.append({
                    "word": w.word,
                    "definition": w.definition,
                    "phonetic": w.phonetic,
                    "pos": w.pos,
                    "example": w.example,
                    "mnemonic": w.mnemonic,
                    "tags": w.tags,
                    "state": w.state,
                    "interval_days": w.interval_days,
                    "ease_factor": w.ease_factor,
                    "reps": w.reps,
                    "lapses": w.lapses,
                    "due_date": w.due_date,
                })
                total_words += 1

            export_data.append({
                "group_name": g.name,
                "description": g.description,
                "color": g.color,
                "words": word_list
            })

        os.makedirs(os.path.dirname(os.path.abspath(filepath)), exist_ok=True)
        with open(filepath, "w", encoding="utf-8") as f:
            json.dump(export_data, f, indent=2, ensure_ascii=False)

        return total_words

    @staticmethod
    def export_to_csv(db: Database, filepath: str, group_id: int | None = None) -> int:
        """Exports words to a UTF-8 CSV file with BOM for Excel compatibility."""
        words = db.get_words(group_id=group_id, limit=db.count_words(group_id=group_id))
        os.makedirs(os.path.dirname(os.path.abspath(filepath)), exist_ok=True)

        with open(filepath, "w", newline="", encoding="utf-8-sig") as f:
            writer = csv.writer(f)
            writer.writerow(["group", "word", "pos", "phonetic", "definition", "example", "mnemonic", "tags"])
            for w in words:
                writer.writerow([
                    _neutralize_csv_cell(w.group_name or ""),
                    _neutralize_csv_cell(w.word),
                    _neutralize_csv_cell(w.pos),
                    _neutralize_csv_cell(w.phonetic),
                    _neutralize_csv_cell(w.definition),
                    _neutralize_csv_cell(w.example),
                    _neutralize_csv_cell(w.mnemonic),
                    _neutralize_csv_cell(w.tags),
                ])
        return len(words)

    @staticmethod
    def export_sqlite_backup(db: Database, filepath: str) -> str:
        """Creates a consistent SQLite backup snapshot safe under WAL mode."""
        if db.db_path == ":memory:":
            raise ValueError("In-memory database cannot be backed up to a file.")
        os.makedirs(os.path.dirname(os.path.abspath(filepath)), exist_ok=True)
        src = sqlite3.connect(db.db_path, timeout=15.0)
        dst = sqlite3.connect(filepath, timeout=15.0)
        try:
            src.backup(dst)
        finally:
            dst.close()
            src.close()
        return filepath

    @staticmethod
    def normalize_json_decks(data: Any) -> List[Dict[str, Any]]:
        """Validates and normalizes a list of decks, coercing null optional fields to ''."""
        if not isinstance(data, list):
            raise ValueError("Invalid JSON format: root element must be a list of decks.")

        normalized: List[Dict[str, Any]] = []
        for deck in data:
            if not isinstance(deck, dict) or not isinstance(deck.get("words"), list):
                raise ValueError("Each deck needs a words list.")
            group_name = _coerce_text(deck.get("group_name"), "group_name", required=True, maximum=100)
            description = _coerce_text(deck.get("description"), "description")
            color = _coerce_text(deck.get("color"), "color") or "cyan"
            words_out: List[Dict[str, str]] = []
            for word in deck["words"]:
                if not isinstance(word, dict):
                    raise ValueError("Each word must be an object.")
                words_out.append({
                    "word": _coerce_text(word.get("word"), "word", required=True, maximum=500),
                    "definition": _coerce_text(word.get("definition"), "definition", required=True),
                    "phonetic": _coerce_text(word.get("phonetic"), "phonetic"),
                    "pos": _coerce_text(word.get("pos"), "pos"),
                    "example": _coerce_text(word.get("example"), "example"),
                    "mnemonic": _coerce_text(word.get("mnemonic"), "mnemonic"),
                    "tags": _coerce_text(word.get("tags"), "tags"),
                })
            normalized.append({
                "group_name": group_name,
                "description": description,
                "color": color,
                "words": words_out,
            })
        return normalized

    @staticmethod
    def parse_csv_text(
        content: str,
        default_group: str = "Imported",
        *,
        allow_headerless: bool = False,
    ) -> List[Dict[str, Any]]:
        """Parses CSV text using unified case-insensitive headers and aliases."""
        text = content.lstrip("\ufeff")
        reader = csv.reader(io.StringIO(text))
        header = next(reader, None)
        if not header:
            return []

        col_map = {col.strip().lower(): idx for idx, col in enumerate(header)}

        def column(*names: str) -> int | None:
            return next((col_map[name] for name in names if name in col_map), None)

        group_idx = column("group")
        word_idx = column("word")
        def_idx = column("definition", "meaning", "def")
        pos_idx = column("pos", "part of speech")
        phonetic_idx = column("phonetic", "pronunciation")
        example_idx = column("example", "sentence")
        mnemonic_idx = column("mnemonic", "hint")
        tags_idx = column("tags", "tag")

        if word_idx is None or def_idx is None:
            if allow_headerless and len(header) >= 2:
                word_idx, def_idx = 0, 1
            else:
                raise ValueError("CSV needs word and definition (or meaning) columns.")

        def cell(row: List[str], idx: int | None) -> str:
            if idx is None or len(row) <= idx or row[idx] is None:
                return ""
            return row[idx].strip()

        decks: Dict[str, List[Dict[str, str]]] = {}
        for row in reader:
            if not row or len(row) <= word_idx:
                continue
            term = cell(row, word_idx)
            definition = cell(row, def_idx)
            if not term or not definition:
                continue
            gname = cell(row, group_idx) or default_group
            decks.setdefault(gname, []).append({
                "word": term,
                "definition": definition,
                "pos": cell(row, pos_idx),
                "phonetic": cell(row, phonetic_idx),
                "example": cell(row, example_idx),
                "mnemonic": cell(row, mnemonic_idx),
                "tags": cell(row, tags_idx),
            })

        return [{"group_name": name, "description": "", "color": "cyan", "words": words} for name, words in decks.items()]

    @staticmethod
    def import_decks(db: Database, decks: List[Dict[str, Any]]) -> Tuple[int, int]:
        """Batch-imports normalized deck dicts in a single SQLite write pass."""
        groups_added = 0
        words_added = 0
        now_iso = datetime.now(timezone.utc).isoformat()
        existing_groups = {g.name.lower(): g.id for g in db.get_groups()}

        with db.get_connection() as conn:
            cursor = conn.cursor()
            for item in decks:
                group_name = _coerce_text(item.get("group_name") or "Imported", "group_name", required=True, maximum=100)
                key = group_name.lower()
                if key in existing_groups:
                    gid = existing_groups[key]
                else:
                    cursor.execute(
                        "INSERT INTO groups (name, description, color, created_at) VALUES (?, ?, ?, ?)",
                        (
                            group_name,
                            _coerce_text(item.get("description"), "description"),
                            _coerce_text(item.get("color"), "color") or "cyan",
                            now_iso,
                        ),
                    )
                    gid = cursor.lastrowid
                    existing_groups[key] = gid
                    groups_added += 1

                cursor.execute("SELECT LOWER(word) FROM words WHERE group_id = ?", (gid,))
                existing_words = {row[0] for row in cursor.fetchall()}

                batch = []
                for w in item.get("words", []):
                    term = _coerce_text(w.get("word"), "word", maximum=500)
                    definition = _coerce_text(w.get("definition"), "definition")
                    if not term or not definition or term.lower() in existing_words:
                        continue
                    existing_words.add(term.lower())
                    batch.append((
                        gid,
                        term,
                        definition,
                        _coerce_text(w.get("phonetic"), "phonetic"),
                        _coerce_text(w.get("pos"), "pos"),
                        _coerce_text(w.get("example"), "example"),
                        _coerce_text(w.get("mnemonic"), "mnemonic"),
                        _coerce_text(w.get("tags"), "tags"),
                        "new",
                        now_iso,
                        now_iso,
                    ))

                if batch:
                    cursor.executemany(
                        """
                        INSERT INTO words (
                            group_id, word, definition, phonetic, pos,
                            example, mnemonic, tags, state, created_at, due_date
                        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                        """,
                        batch,
                    )
                    words_added += len(batch)

            conn.commit()

        return groups_added, words_added

    @staticmethod
    def import_from_json(db: Database, filepath: str) -> Tuple[int, int]:
        """Imports groups and words from a JSON file with fresh learning schedules."""
        with open(filepath, "r", encoding="utf-8-sig") as f:
            data = json.load(f)
        normalized = DataExporter.normalize_json_decks(data)
        return DataExporter.import_decks(db, normalized)

    @staticmethod
    def import_from_csv(db: Database, filepath: str, default_group: str = "Imported") -> Tuple[int, int]:
        """Imports words from a UTF-8 CSV file with unified header/alias handling."""
        with open(filepath, "r", encoding="utf-8-sig") as f:
            content = f.read()
        decks = DataExporter.parse_csv_text(content, default_group=default_group, allow_headerless=True)
        return DataExporter.import_decks(db, decks)
