#!/usr/bin/env bash
# The stages of the pipeline, in one script so that they run the same on a laptop and on a CI runner.
#
#   ci/pipeline.sh check   environments/dev      format, validate, test, plan (saves the plan)
#   ci/pipeline.sh release environments/prod     approval gate, apply the saved plan, smoke test
#
# Needs: PG_CONN_STR for the directory (a CI secret), and APPROVED=yes to release to prod.
set -euo pipefail

mode="$1"
dir="$2"
name="$(basename "$dir")"
root="$(cd "$(dirname "$0")/.." && pwd)"

stage() { printf '\n== stage: %s\n' "$1"; }

case "$mode" in
  check)
    stage "format"
    terraform fmt -check -recursive "$root"

    stage "validate"
    (cd "$root/$dir" && terraform init -input=false -no-color > /dev/null && terraform validate -no-color)

    stage "test"
    (cd "$root/modules/shop" && terraform init -input=false -no-color > /dev/null && terraform test -no-color)

    stage "plan"
    (cd "$root/$dir" &&
      terraform plan -input=false -no-color -out=tfplan > /dev/null &&
      terraform show -no-color tfplan > plan.txt &&
      grep -E '^(Plan:|No changes)' plan.txt)
    echo "plan saved as $dir/tfplan and $dir/plan.txt"
    ;;

  release)
    stage "approval"
    if [ "$name" = "prod" ] && [ "${APPROVED:-}" != "yes" ]; then
      echo "prod needs an approval. Stopping here. Nothing has been applied."
      exit 2
    fi
    echo "approved"

    stage "apply"
    (cd "$root/$dir" && terraform apply -input=false -no-color tfplan | grep -E '^(Apply complete|Error)')

    stage "smoke test"
    url="$(cd "$root/$dir" && terraform output -raw url)"
    curl -fsS "$url" | grep -o "Environment: <b>[^<]*</b> &nbsp; Site version: <b>[^<]*" | sed 's/<[^>]*>//g; s/&nbsp;//g'
    ;;

  *)
    echo "usage: ci/pipeline.sh check|release <directory>" >&2
    exit 64
    ;;
esac
