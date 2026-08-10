class FrameworkSelector extends HTMLElement {
    constructor() {
        super();
        this.fields = document.createElement('fieldset');
        this.legend = document.createElement('legend');
        this.legend.textContent = 'Apply to framework(s):';
        this.fields.append(this.legend);

        this.loading = document.createElement('div');
        this.loading.textContent = 'Loading...';
        this.fields.append(this.loading);
    }

    connectedCallback() {
        this.append(this.fields);

        fetch('/api/v1/contrib/hks3_framework_editor/frameworks').then(res => {
            if (!res.ok) {
                this.loading.textContent = `Failed to load frameworks: ${res.status}`;
            } else {
                res.json().then(f => this.showFrameworks(f));
            }
        });
    }

    showFrameworks(frameworks) {
        const createFrameworkDiv = (fw) => {
            const div = document.createElement('div');
            const input = document.createElement('input');
            input.id = `framework_${fw.frameworkcode}`;
            input.type = 'checkbox';
            div.append(input);
            const label = document.createElement('label');
            label.setAttribute('for', input.id);
            label.textContent = fw.frameworktext;
            div.append(label);
            return [div, input];
        };

        const inputs = [];
        const [allDiv, allInput] = createFrameworkDiv({ frameworkcode: '', frameworktext: 'All' });
        this.fields.append(allDiv);

        for (const fw of frameworks) {
            const [div, input] = createFrameworkDiv(fw);
            this.fields.append(div);
            inputs.push(input);
        }

        this.loading.style.display = 'none';

        allInput.onchange = (ev) => {
            for (const input of inputs) {
                input.checked = allInput.checked;
            }
        };
    }
}

class FieldSelector extends HTMLElement {
    constructor() {
        super();
        this.fields = document.createElement('fieldset');
        this.legend = document.createElement('legend');
        this.legend.textContent = 'Apply to field(s):';
        this.fields.append(this.legend);

        this.form = document.createElement('form');
        this.fields.append(this.form);
        this.form.style.display = 'grid';
        this.form.style.gridTemplateColumns = '2fr 1fr';
        this.form.style.gap = '5px';

        const label = document.createElement('label');
        label.textContent = 'Add field: ';
        this.input = document.createElement('input');
        label.append(this.input);
        this.form.append(label);

        const button = document.createElement('button');
        button.type = 'submit';
        button.textContent = 'Add';
        this.form.append(button);

        this.form.onsubmit = (ev) => {
            ev.preventDefault();
            this.addField(this.input.value);
        };
    }

    connectedCallback() {
        this.append(this.fields);

        this.tagDescriptions = fetch('/api/v1/contrib/hks3_framework_editor/tags').then(res => {
            if (!res.ok) {
                console.error(`Failed to load tags: ${res.status}`);
                return {};
            } else {
                return res.json();
            }
        });

        this.addField('001');
        this.addField('245');
        this.addField('773');
    }

    addField(tag) {
        const span = document.createElement('span');
        span.textContent = tag;
        this.tagDescriptions.then(dict => {
            span.textContent += ` (${dict[tag] || "unknown"})`;
        });
        this.form.append(span);

        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = 'Remove';
        button.onclick = (ev) => {
            span.remove();
            button.remove();
        };

        this.form.append(button);
    }
}

class SubfieldEditor extends HTMLElement {
    constructor() {
        super();

        this.fields = document.createElement('fieldset');
        this.legend = document.createElement('legend');
        this.legend.textContent = 'Subfield settings:';
        this.fields.append(this.legend);

        this.grid = document.createElement('div');
        this.grid.style.display = 'grid';
        this.grid.style.gridTemplateColumns = '1fr max-content';
        this.grid.style.gap = '5px';
        this.grid.style.justifyItems = 'start';
        this.fields.append(this.grid);

        {
            const input = document.createElement('input');
            input.type = 'checkbox';
            input.id = 'staffCheckbox';

            const label = document.createElement('label');
            label.setAttribute('for', input.id);
            label.textContent = 'Visible in Staff';

            this.grid.append(label, input);
            this.staff = input;
        }

        {
            const input = document.createElement('input');
            input.type = 'checkbox';
            input.id = 'opacCheckbox';

            const label = document.createElement('label');
            label.setAttribute('for', input.id);
            label.textContent = 'Visible in OPAC';

            this.grid.append(label, input);
            this.opac = input;
        }

        {
            const input = document.createElement('input');
            input.type = 'checkbox';
            input.id = 'editorCheckbox';

            const label = document.createElement('label');
            label.setAttribute('for', input.id);
            label.textContent = 'Visible in Editor';

            this.grid.append(label, input);
            this.editor = input;
        }

        {
            const input = document.createElement('select');
            input.id = 'valueBuilder';
            input.disabled = true;

            const label = document.createElement('label');
            label.setAttribute('for', input.id);
            label.textContent = 'Value builder';

            this.valueBuilderPlaceholder = document.createElement('option');
            this.valueBuilderPlaceholder.textContent = 'Loading...';
            input.append(this.valueBuilderPlaceholder);

            this.grid.append(label, input);
            this.valueBuilder = input;
        }
    }

    connectedCallback() {
        this.append(this.fields);

        fetch('/api/v1/contrib/hks3_framework_editor/value_builders').then(res => {
            if (!res.ok) {
                this.valueBuilderPlaceholder.textContent = `Failed to load value_builders: ${res.status}`;
                return [];
            } else {
                return res.json();
            }
        }).then(plugins => {
            if (plugins) {
                this.valueBuilderPlaceholder.remove();
                this.valueBuilder.disabled = false;
                for (const plugin of plugins) {
                    const option = document.createElement('option');
                    option.value = option.textContent = plugin;
                    this.valueBuilder.append(option);
                }
            }
        });
    }
}

try {
    customElements.define('fweditor-fwselector', FrameworkSelector);
    customElements.define('fweditor-fieldselector', FieldSelector);
    customElements.define('fweditor-subfieldeditor', SubfieldEditor);
} catch (err) {
    console.error("Error registering components:", err);
}
