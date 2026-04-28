# 21clawsnewest Architecture Principles

## Core Principle
Upstream OpenClaw in `core/openclaw` remains untouched and is treated as a pull-only source of truth.

## Extension Principle
Zero-token and low-cost capabilities are adapted into isolated providers/adapters under `extensions/`.

## Orchestration Principle
All 21claws agents, scheduling, and routing logic live outside OpenClaw core in `orchestration/`.

## Upgrade Principle
Upstream updates should be pulled into `core/openclaw` without merge pollution from local customizations.

## Cost Principle
Provider routing should prioritize local/free/browser-assisted providers before paid API paths.
