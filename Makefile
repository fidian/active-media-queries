.PHONY: all clean test

all: node_modules
	./build

test: node_modules
	npm test

node_modules: package.json
	npm install
	touch node_modules

clean:
	rm -rf node_modules
