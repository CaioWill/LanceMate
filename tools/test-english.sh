#!/usr/bin/env bash
# SPDX-License-Identifier: AGPL-3.0-only
# Verificações do vocabulário complementar e da escrita, sem instalar o app.
set -eu
cd "$(dirname "$0")/.."
node tools/english-plan.cjs
node tests/english-plan.cjs
node tests/english-calendar.cjs
node tests/english-practice.cjs
node tests/english-context.cjs
node tests/english-ink.cjs
node tests/caneta-lab.cjs
node tests/english-more.cjs
