.PHONY: setup dev dev-api dev-web seed test lint typecheck build docker-up docker-down

setup:
	npm install

dev: dev-api

dev-api:
	npm run dev:api

dev-web:
	npm run dev:web

seed:
	npm run seed

test:
	npm run test

lint:
	npm run lint

typecheck:
	npm run typecheck

build:
	npm run build

docker-up:
	npm run docker:up

docker-down:
	npm run docker:down
