#!/usr/bin/env bash

command -v direnv >/dev/null 2>&1 source .envrc || direnv allow

bun install
