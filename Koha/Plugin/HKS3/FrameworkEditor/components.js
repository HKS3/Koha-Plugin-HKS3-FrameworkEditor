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
            label.for = input.id;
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

        const form = document.createElement('form');
        this.fields.append(form);

        const label = document.createElement('label');
        label.textContent = 'Add field:';
        this.input = document.createElement('input');
        label.append(this.input);
        form.append(label);

        const button = document.createElement('button');
        button.type = 'submit';
        button.textContent = 'Add';
        form.append(button);

        form.onsubmit = (ev) => {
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
                return res.json().then(tags => tags);
            }
        });

        this.addField('001');
        this.addField('245');
        this.addField('773');
    }

    addField(tag) {
        const div = document.createElement('div');

        const span = document.createElement('span');
        span.textContent = tag;
        this.tagDescriptions.then(dict => {
            span.textContent += ` (${dict[tag] || "unknown"})`;
        });
        div.append(span);

        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = 'Remove';
        button.onclick = (ev) => {
            div.remove();
        };
        div.append(button);

        this.fields.append(div);
    }
}

try {
    customElements.define('fweditor-fwselector', FrameworkSelector);
    customElements.define('fweditor-fieldselector', FieldSelector);
} catch (err) {
    console.error("Error registering components:", err);
}
