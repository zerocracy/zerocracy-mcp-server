# SPDX-FileCopyrightText: Copyright (c) 2025-2026 Zerocracy
# SPDX-License-Identifier: MIT

.PHONY: all test lint it tsc package clean
.ONESHELL:
.SHELLFLAGS := -e -o pipefail -c
.SECONDARY:
SHELL := bash

all: test lint it tsc package

lint:
	npx -y eslint . --config eslint.config.mjs

test:
	node --experimental-vm-modules node_modules/jest/bin/jest.js --config jest.config.ts --no-color --ci

it:
	set -e; response=$$(mktemp "$${TMPDIR:-/tmp}/zerocracy-tools.XXXXXX"); \
	trap 'rm -f -- "$$response"' EXIT; \
	npx -y @modelcontextprotocol/inspector --cli --config test/fixtures/claude-desktop-config.json \
		--server zerocracy --method tools/list > "$$response"; \
	jq -es 'length == 1 and any(.[0].tools[]?; .name == "give_management_advice")' "$$response" > /dev/null || { cat "$$response"; exit 1; }

tsc:
	npx -y tsc --noEmit --project tsconfig.json

package:
	node test/package.mjs

clean:
	rm -rf dist temp coverage
