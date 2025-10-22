#!/usr/bin/env bash

root=$(git rev-parse --show-toplevel)

git ls-files

cat $root/CONTEXT.md

if [ -n "${CLAUDE_CODE-}" ]; then
    cat $root/.claude/CONTEXT.md
fi

if [ -n "${CODEX_CLI-}" ]; then
    cat $root/.codex/CONTEXT.md
fi

if [ -n "${GEMINI_CLI-}" ]; then
    # TODO
    echo
fi

docs=$(git ls-files --cached --others --exclude-standard -- '*.md')
for doc in $docs; do
    bun run $root/scripts/get_frontmatter.ts "$doc"
done
