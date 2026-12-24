NPM ?= npm

.PHONY: help
help: ## Show available commands
	@grep -E '^[a-zA-Z0-9_-]+:.*?## .*$$' $(MAKEFILE_LIST) | sort | awk 'BEGIN {FS = ":.*?## "}; {printf "\033[36m%-15s\033[0m %s\n", $$1, $$2}'

.PHONY: deps
deps: ## Install project dependencies
	@$(NPM) install --ignore-scripts

.PHONY: dev
dev: ## Run the documentation site on port 3400
	@$(NPM) run dev

.PHONY: build
build: ## Build the package into dist
	@$(NPM) run build

.PHONY: site
site: ## Build the documentation site into site/dist
	@$(NPM) run build:site

.PHONY: preview
preview: site ## Build the documentation site and serve it on port 3400
	@$(NPM) run preview:site

.PHONY: api
api: ## Regenerate props reference from the source
	@$(NPM) run gen:api

.PHONY: typecheck
typecheck: ## Run TypeScript type checking
	@$(NPM) run typecheck

.PHONY: lint
lint: ## Run ESLint
	@$(NPM) run lint

.PHONY: test
test: ## Run tests
	@$(NPM) run test

.PHONY: check
check: typecheck lint test ## Run every check that CI runs
	@$(NPM) run check:api

.PHONY: pack
pack: ## Build the package archive to try in another project
	@$(NPM) pack

.PHONY: clean
clean: ## Remove build artifacts and dependencies
	@rm -rf dist site/dist node_modules *.tgz

.DEFAULT_GOAL := help
