"""Consumed surface of ``hermes_cli.projects_db`` as of Hermes v1.0.6.

This is an internal Hermes API, not a versioned plugin API. Re-check the
signatures and dataclass fields against the installed checkout after a Hermes
update; see the compatibility section of README.md.
"""

from dataclasses import dataclass
from pathlib import Path
from sqlite3 import Connection

@dataclass
class ProjectFolder:
	path: str
	label: str | None
	is_primary: bool
	added_at: int

@dataclass
class Project:
	id: str
	slug: str
	name: str
	created_at: int
	description: str | None
	icon: str | None
	color: str | None
	board_slug: str | None
	primary_path: str | None
	archived: bool
	folders: list[ProjectFolder]

def connect(db_path: Path | None = None) -> Connection: ...
def list_projects(conn: Connection, *, include_archived: bool = False) -> list[Project]: ...
def get_project(conn: Connection, id_or_slug: str) -> Project | None: ...
def archive_project(conn: Connection, project_id: str) -> bool: ...
def delete_project(conn: Connection, project_id: str) -> bool: ...
def create_project(
	conn: Connection,
	*,
	name: str,
	slug: str | None = None,
	folders: list[str] | None = None,
	primary_path: str | None = None,
	description: str | None = None,
	icon: str | None = None,
	color: str | None = None,
	board_slug: str | None = None,
	allow_duplicate_path: bool = False,
) -> str: ...
def add_folder(
	conn: Connection,
	project_id: str,
	path: str,
	*,
	label: str | None = None,
	is_primary: bool = False,
) -> str: ...
def remove_folder(conn: Connection, project_id: str, path: str) -> bool: ...
def project_for_path(
	conn: Connection, path: str, *, include_archived: bool = False
) -> Project | None: ...
