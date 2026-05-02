from pathlib import Path

import typer

from vgc_coach.config import get_settings

app = typer.Typer(help="Agentic VGC preparation and replay review assistant.")


@app.callback()
def main() -> None:
    """CLI entrypoint."""


@app.command("info")
def info() -> None:
    """Show the current scaffold configuration."""

    settings = get_settings()
    typer.echo(f"Environment: {settings.environment}")
    typer.echo(f"Data dir: {settings.data_dir}")
    typer.echo(f"Reports dir: {settings.reports_dir}")
    typer.echo(f"Database path: {settings.db_path}")


@app.command("doctor")
def doctor() -> None:
    """Validate the scaffold directories exist."""

    settings = get_settings()
    paths: list[Path] = [settings.data_dir, settings.reports_dir, settings.db_path.parent]
    missing = [path for path in paths if not path.exists()]
    if missing:
        for path in missing:
            typer.echo(f"Missing: {path}")
        raise typer.Exit(code=1)
    typer.echo("Scaffold is ready.")
