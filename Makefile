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
	mkdir -p temp
	npx -y @modelcontextprotocol/inspector --cli --config test/fixtures/claude-desktop-config.json \
		--server zerocracy --method tools/list > temp/tools.json
	jq -es 'length == 1 and any(.[0].tools[]?; .name == "give_management_advice")' temp/tools.json > /dev/null || { cat temp/tools.json; exit 1; }
	rm -rf temp

tsc:
	npx -y tsc --noEmit --project tsconfig.json

package:
	node test/package.mjs

clean:
	rm -rf dist temp coverage
