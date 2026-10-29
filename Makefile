.PHONY: install

build:
	cd vue-ui && npm run build
	cp vue-ui/dist/assets/index-*.js Koha/Plugin/HKS3/FrameworkEditor/ui-index.js
	cp vue-ui/dist/assets/index-*.css Koha/Plugin/HKS3/FrameworkEditor/ui-index.css
	zip -r plugin.kpz Koha

install: build
	rsync -av Koha ${PLUGINS_DIR}/
