.PHONY: install

build:
	cd preact-ui && npm run build
	cp preact-ui/dist/assets/index-*.js Koha/Plugin/HKS3/FrameworkEditor/preact-index.js
	cp preact-ui/dist/assets/index-*.css Koha/Plugin/HKS3/FrameworkEditor/preact-index.css
	zip -r plugin.kpz Koha

install: build
	rsync -av Koha ${PLUGINS_DIR}/
