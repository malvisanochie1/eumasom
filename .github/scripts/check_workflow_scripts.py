"""Fails if any shell step in the workflows has a syntax error, before it can break a deploy."""

import glob
import re
import subprocess
import sys

import yaml

EXPRESSION = re.compile(r"\$\{\{.*?\}\}", re.S)

failures = 0
for path in sorted(glob.glob(".github/workflows/*.yml")):
    with open(path, encoding="utf-8") as file:
        workflow = yaml.safe_load(file)
    for job_name, job in workflow.get("jobs", {}).items():
        for step in job.get("steps", []):
            script = step.get("run")
            if not script:
                continue
            # GitHub fills ${{ … }} in before the shell runs; any word stands in for it here.
            check = subprocess.run(
                ["bash", "-n"], input=EXPRESSION.sub("X", script), text=True, capture_output=True
            )
            if check.returncode:
                failures += 1
                name = step.get("name", "unnamed step")
                print(f"{path} › {job_name} › {name}: {check.stderr.strip()}")

if failures:
    sys.exit(f"{failures} workflow step(s) have shell syntax errors.")
print("Every workflow shell step parses.")
