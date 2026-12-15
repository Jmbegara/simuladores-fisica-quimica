"""Conserva el comando de construcción del Laboratorio atómico."""
from pathlib import Path
from runpy import run_path

builder = Path(__file__).resolve().parents[2] / 'tools/build_portables.py'
run_path(str(builder))['build']('atomico')
