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

    getSelectedFrameworks() {
        const frameworks = [];
        for (const input of this.inputs) {
            if (input.checked) {
                const code = input.id.split('_')[1];
                frameworks.push(code);
            }
        }
        return frameworks;
    }

    onChange() {
        this.dispatchEvent(new CustomEvent('fweditor-changed'));
    }

    showFrameworks(frameworks) {
        const createFrameworkDiv = (fw) => {
            const div = document.createElement('div');
            const input = document.createElement('input');
            if (fw.frameworkcode === null) {
                input.id = 'all_frameworks';
            } else {
                input.id = `framework_${fw.frameworkcode}`;
            }
            input.type = 'checkbox';
            input.onchange = () => this.onChange();
            div.append(input);
            const label = document.createElement('label');
            label.setAttribute('for', input.id);
            label.textContent = fw.frameworktext;
            if (fw.frameworkcode) {
                label.textContent += ` (${fw.frameworkcode})`;
            }
            div.append(label);
            return [div, input];
        };

        this.inputs = [];
        const [allDiv, allInput] = createFrameworkDiv({ frameworkcode: null, frameworktext: 'All' });
        this.fields.append(allDiv);

        for (const fw of frameworks) {
            const [div, input] = createFrameworkDiv(fw);
            this.fields.append(div);
            this.inputs.push(input);
        }

        this.loading.style.display = 'none';

        allInput.onchange = (ev) => {
            for (const input of this.inputs) {
                input.checked = allInput.checked;
            }
        };

        this.querySelector('#framework_BKS').checked = true;
    }
}

class FieldSelector extends HTMLElement {
    constructor() {
        super();
        this.fields = document.createElement('fieldset');
        this.legend = document.createElement('legend');
        this.fields.append(this.legend);

        this.form = document.createElement('form');
        this.fields.append(this.form);
        this.form.style.display = 'grid';
        this.form.style.gridTemplateColumns = '2fr 1fr';
        this.form.style.gap = '5px';

        const div = document.createElement('div');
        this.label = document.createElement('label');
        this.input = document.createElement('input');
        this.input.id = Math.random().toString(16);
        this.label.setAttribute('for', this.input.id);
        div.append(this.label);
        div.append(this.input);
        this.form.append(div);

        const button = document.createElement('button');
        button.type = 'submit';
        button.textContent = 'Add';
        this.form.append(button);

        this.form.onsubmit = (ev) => {
            ev.preventDefault();
            this.addField(this.input.value);
        };

        this.selectedFields = {};
    }

    connectedCallback() {
        this.append(this.fields);
        const name = this.getAttribute('name');
        this.legend.textContent = `Apply to ${name}(s):`;
        this.label.textContent = `Add ${name}: `;
        if (this.getAttribute('descriptionsUrl')) {
            this.tagDescriptions = fetch(this.getAttribute('descriptionsUrl')).then(res => {
                if (!res.ok) {
                    console.error(`Failed to load tags: ${res.status}`);
                    return {};
                } else {
                    return res.json();
                }
            });
        } else {
            this.tagDescriptions = Promise.resolve(null);
        }

        if (name == 'field') {
            this.addField('773');
        } else {
            this.addField('w');
        }
    }

    addField(tag) {
        if (this.selectedFields[tag]) return;
        const span = document.createElement('span');
        span.textContent = tag;
        this.tagDescriptions.then(dict => {
            if (dict !== null) {
                span.textContent += ` (${dict[tag] || "unknown"})`;
            }
        });
        this.form.append(span);

        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = 'Remove';
        button.onclick = (ev) => {
            span.remove();
            button.remove();
            delete this.selectedFields[tag];
            this.onChange();
        };

        this.form.append(button);
        this.selectedFields[tag] = true;
        this.onChange();
    }

    getSelectedFields() {
        return Object.keys(this.selectedFields);
    }

    onChange() {
        this.dispatchEvent(new CustomEvent('fweditor-changed'));
    }
}

class SubfieldEditor extends HTMLElement {
    constructor() {
        super();

        this.fields = document.createElement('fieldset');
        this.fields.innerHTML = `
            <style scoped>
                .grid {
                    display: grid;
                    grid-template-columns: 1fr max-content;
                    gap: 5px;
                    justify-items: start;
                }
            </style>

            <legend> Subfield settings: </legend>
            <details id="basicDetails">
                <summary> Basic constraints (open to edit) </summary>
                <div class="grid">
                    <label for="liblibrarian"> Description (staff) </label>
                    <input id="liblibrarian" type="text" />

                    <label for="libopac"> Description (OPAC) </label>
                    <input id="libopac" type="text" />

                    <label for="repeatable"> Repeatable </label>
                    <input id="repeatable" type="checkbox" />

                    <label for="mandatory"> Mandatory </label>
                    <input id="mandatory" type="checkbox" />

                    <label for="important"> Important </label>
                    <input id="important" type="checkbox" />
                </div>
            </details>

            <details id="advancedDetails" open>
                <summary> Advanced constraints (close to ignore) </summary>
                <div class="grid">
                    <label for="staff"> Visible in Staff </label>
                    <input id="staff" type="checkbox" /> 

                    <label for="opac"> Visible in OPAC </label>
                    <input id="opac" type="checkbox" /> 

                    <label for="editor"> Visible in Editor </label>
                    <input id="editor" type="checkbox" /> 

                    <label for="collapsed"> Collapsed </label>
                    <input id="collapsed" type="checkbox" /> 
                </div>
            </details>

            <details id="otherDetails" open>
                <summary> Other options (close to ignore) </summary>
                <div class="grid">
                    <label for="valueBuilder"> Value builder </label>
                    <select id="valueBuilder" type="checkbox" disabled="true"> 
                        <option id="valueBuilderPlaceholder"> Loading... </option>
                    </select>
                </div>
            </details>
        `;
    }

    connectedCallback() {
        this.append(this.fields);

        const inputs = [
            'liblibrarian', 'libopac', 'repeatable', 'mandatory', 'important',
            'staff', 'opac', 'editor', 'collapsed',
            'valueBuilder'
        ];
        this.inputs = {};
        for (const id of inputs) {
            this.inputs[id] = this.querySelector(`#${id}`)
            this.inputs[id].onchange = () => this.onChange();
        }

        this.sections = {};
        for (const id of ['basicDetails', 'advancedDetails', 'otherDetails']) {
            this.sections[id] = this.querySelector(`#${id}`);
            this.sections[id].ontoggle = () => {
                const summary = this.sections[id].querySelector('summary');
                const [_, summaryText] = summary.textContent.match('^([^\(]+)');
                if (this.sections[id].open) {
                    summary.textContent = `${summaryText} (close to ignore)`;
                } else {
                    summary.textContent = `${summaryText} (open to edit)`;
                }
                this.onChange();
            };
        }

        fetch('/api/v1/contrib/hks3_framework_editor/value_builders').then(res => {
            if (!res.ok) {
                this.querySelector('#valueBuilderPlaceholder').textContent = `Failed to load value_builders: ${res.status}`;
                return [];
            } else {
                return res.json();
            }
        }).then(plugins => {
            if (plugins) {
                this.querySelector('#valueBuilderPlaceholder').remove();
                this.inputs.valueBuilder.disabled = false;
                for (const plugin of plugins) {
                    const option = document.createElement('option');
                    option.value = option.textContent = plugin;
                    this.inputs.valueBuilder.disabled = false;
                    this.inputs.valueBuilder.append(option);
                }
            }
        });
    }

    getSettings() {
        let settings = {};

        if (this.sections.basicDetails.open) {
            settings = {
                ...settings,
                liblibrarian: this.inputs.liblibrarian.value,
                libopac: this.inputs.libopac.value,
                repeatable: this.inputs.repeatable.checked,
                mandatory: this.inputs.mandatory.checked,
                important: this.inputs.important.checked,
            };
        }

        if (this.sections.advancedDetails.open) {
            settings = {
                ...settings,
                opac: this.inputs.opac.checked,
                staff: this.inputs.staff.checked,
                editor: this.inputs.editor.checked,
                collapsed: this.inputs.collapsed.checked,
                hidden: fieldsToHidden(this.inputs.opac.checked, this.inputs.staff.checked, this.inputs.editor.checked, this.inputs.collapsed.checked),
            };
        }
        if (this.sections.otherDetails.open) {
            settings = {
                ...settings,
                value_builder: this.inputs.valueBuilder.value,
            };
        }
        return settings;
    }

    onChange() {
        this.dispatchEvent(new CustomEvent('fweditor-changed'));
    }
}

// https://wiki.koha-community.org/wiki/Hidden_values
// [hidden, opac, staff, editor, collapsed]
// we deliberately pretend Flagged (-8) does not exist,
// since nobody really knows what it does:
// see https://bugs.koha-community.org/bugzilla3/show_bug.cgi?id=14772
const hiddenMap = [
    [-7, 1, 0, 0, 1],
    [-6, 1, 1, 0, 0],
    [-5, 1, 1, 0, 1],
    [-4, 1, 0, 0, 0],
    [-3, 1, 0, 1, 1],
    [-2, 1, 0, 1, 0],
    [-1, 1, 1, 1, 1],
    [ 0, 1, 1, 1, 0],
    [ 1, 0, 1, 1, 1],
    [ 2, 0, 0, 1, 0],
    [ 3, 0, 0, 1, 1],
    [ 4, 0, 1, 1, 0],
    [ 5, 0, 0, 0, 1],
    [ 6, 0, 1, 0, 0],
    [ 7, 0, 1, 0, 1],
    [ 8, 0, 0, 0, 0],
];

function hiddenToFields(hidden) {
    const arr = hiddenMap.find(arr => arr[0] == hidden);
    return { opac: arr[1], staff: arr[2], editor: arr[3], collapsed: arr[4] };
}

function fieldsToHidden(opac, staff, editor, collapsed) {
    return hiddenMap.find(
        arr => arr[1] == +opac && arr[2] == +staff && arr[3] == +editor && arr[4] == +collapsed
    )[0];
}

class ChangesPreview extends HTMLElement {
    constructor() {
        super();

        this.fields = document.createElement('fieldset');
        this.legend = document.createElement('legend');
        this.legend.textContent = 'Changes preview:';
        this.fields.append(this.legend);

        this.previewDiv = document.createElement('div');
        this.previewButton = document.createElement('button');
        this.previewButton.className = 'btn btn-secondary';
        this.previewButton.type = 'button';
        this.previewButton.onclick = () => this.previewChanges();
        this.previewButton.textContent = 'Preview changes';
        this.previewDiv.append(this.previewButton);
        this.fields.append(this.previewDiv);

        this.changes = document.createElement('div');
        this.fields.append(this.changes);

        this.applyDiv = document.createElement('div');
        this.applyButton = document.createElement('button');
        this.applyButton.className = 'btn btn-primary';
        this.applyButton.type = 'button';
        this.applyButton.onclick = () => this.applyChanges();
        this.applyButton.textContent = 'Apply changes';
        this.applyDiv.style.display = 'none';
        this.applyDiv.append(this.applyButton);
        this.fields.append(this.applyDiv);
    }

    connectedCallback() {
        this.append(this.fields);
        for (const child of ['frameworks', 'fields', 'subfields', 'settings']) {
            document.getElementById(this.getAttribute(child)).addEventListener('fweditor-changed', () => this.markDirty());
        }
    }

    markDirty() {
        this.changes.innerHTML = '';
        this.applyDiv.style.display = 'none';
    }

    applyChanges() {
        const frameworks = document.getElementById(this.getAttribute('frameworks')).getSelectedFrameworks();
        const tags = document.getElementById(this.getAttribute('fields')).getSelectedFields();
        const codes = document.getElementById(this.getAttribute('subfields')).getSelectedFields();
        const newSettings = document.getElementById(this.getAttribute('settings')).getSettings();

        const body = {
            frameworks,
            tags,
            codes,
        };
        const settings = [
            'hidden', 'value_builder', 'liblibrarian', 'libopac', 'repeatable', 'mandatory', 'important'
        ];
        for (const key of settings) {
            if (key in newSettings) {
                body[key] = newSettings[key];
            }
        }

        fetch("/api/v1/contrib/hks3_framework_editor/subfield_settings", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(body),
        }).then(res => {
            if (!res.ok) {
                console.error(res);
            } else {
                this.previewChanges();
            }
        });
    }

    describeChanges(currentSettings) {
        const newSettings = document.getElementById(this.getAttribute('settings')).getSettings();

        this.fields.style.display = 'block';
        this.changes.innerHTML = '';

        const seen = {};

        for (const current of currentSettings) {
            seen[`${current.frameworkcode}:${current.tag}`] = true;
            seen[`${current.frameworkcode}:${current.tag}:${current.code}`] = true;
            const changes = [];

            const basics = {
                liblibrarian: "Description (staff)",
                libopac: "Description (OPAC)",
                repeatable: "Repeatable",
                mandatory: "Mandatory",
                important: "Important",
            };
            for (const key of Object.keys(basics)) {
                if (key in newSettings && current[key] !== newSettings[key]) {
                    const isEmpty = (value) => {
                        return value === undefined || value === '';
                    };
                    const old = isEmpty(current[key]) ? '<em>(empty)</em>' : current[key];
                    const neu = isEmpty(newSettings[key]) ? '<em>(empty)</em>' : newSettings[key];
                    changes.push(`<strong>${basics[key]}</strong> changes from <strong>${old}</strong> to <strong>${neu}</strong>`);
                }
            }

            if ('hidden' in newSettings && current.hidden !== newSettings.hidden) {
                const visibility = hiddenToFields(current.hidden);
                if (visibility.opac != newSettings.opac) {
                    changes.push(`<strong>Opac</strong> visibility changes to <strong>${newSettings.opac}</strong>`);
                }
                if (visibility.staff != newSettings.staff) {
                    changes.push(`<strong>Staff</strong> visibility changes to <strong>${newSettings.staff}</strong>`);
                }
                if (visibility.editor != newSettings.editor) {
                    changes.push(`<strong>Editor</strong> visibility changes to <strong>${newSettings.editor}</strong>`);
                }
                if (visibility.collapsed != newSettings.collapsed) {
                    changes.push(`<strong>Collapsed</strong> visibility changes to <strong>${newSettings.collapsed}</strong>`);
                }
            }
            if ('value_builder' in newSettings && current.value_builder !== newSettings.value_builder) {
                changes.push(`<strong>Value builder</strong> changes to <strong>${newSettings.value_builder || "none"}</strong> (from ${current.value_builder || "none"})`);
            }
            if (changes.length > 0) {
                const div = document.createElement('div');
                const h4 = document.createElement('h5');
                h4.innerHTML = `Settings change in subfield <strong>${current.tag}${current.code}</strong>`;
                if (current.frameworkcode) {
                     h4.innerHTML += ` in framework <strong>${current.frameworkcode}</strong>:`;
                } else {
                     h4.innerHTML += ` in <strong>Default framework</strong>:`;
                }
                const ul = document.createElement('ul');
                for (const change of changes) {
                    const li = document.createElement('li');
                    li.innerHTML = change;
                    ul.append(li);
                }
                div.append(h4);
                div.append(ul);
                this.changes.append(div);
            }
        }

        const frameworks = document.getElementById(this.getAttribute('frameworks')).getSelectedFrameworks();
        const fields = document.getElementById(this.getAttribute('fields')).getSelectedFields();
        const subfields = document.getElementById(this.getAttribute('subfields')).getSelectedFields();
        const missing = [];
        for (const fw of frameworks) {
            for (const f of fields) {
                if (!seen[`${fw}:${f}`]) {
                    missing.push([fw, f]);
                } else {
                    for (const sf of subfields) {
                        if (!seen[`${fw}:${f}:${sf}`]) {
                            missing.push([fw, f, sf]);
                        }
                    }
                }
            }
        }
        if (missing.length > 0) {
            const div = document.createElement('div');
            const h4 = document.createElement('h5');
            h4.innerHTML = `Missing (sub)fields:`;
            const ul = document.createElement('ul');
            for (const miss of missing) {
                const li = document.createElement('li');
                const type = miss.length > 2 ? 'Subfield' : 'Field';
                li.innerHTML = `${type} <strong>${miss[1]}${miss[2] || ' (all selected subfields)'}</strong>`;
                if (miss[0]) {
                    li.innerHTML += ` in framework <strong>${miss[0]}</strong>`;
                } else {
                    li.innerHTML += ` in <strong>Default framework</strong>`;
                }
                ul.append(li);
            }
            div.append(h4);
            div.append(ul);
            this.changes.append(div);
        }

        if (!this.changes.innerHTML) {
            const span = document.createElement('span');
            span.textContent = 'No changes required';
            this.changes.append(span);
            this.applyDiv.style.display = 'none';
        } else {
            this.applyDiv.style.display = 'block';
        }
    }

    previewChanges() {
        const frameworks = document.getElementById(this.getAttribute('frameworks')).getSelectedFrameworks();
        const fields = document.getElementById(this.getAttribute('fields')).getSelectedFields();
        const subfields = document.getElementById(this.getAttribute('subfields')).getSelectedFields();

        const params = new URLSearchParams();
        params.set('frameworks', frameworks.join(','));
        params.set('tags', fields.join(','));
        params.set('codes', subfields.join(','));

        fetch(
            "/api/v1/contrib/hks3_framework_editor/subfield_settings?" + params.toString()
        ).then(res => {
            if (!res.ok) {
                console.error(res);
            } else {
                return res.json();
            }
        }).then(current => this.describeChanges(current));
    }
}

try {
    customElements.define('fweditor-fwselector', FrameworkSelector);
    customElements.define('fweditor-fieldselector', FieldSelector);
    customElements.define('fweditor-subfieldeditor', SubfieldEditor);
    customElements.define('fweditor-changespreview', ChangesPreview);
} catch (err) {
    console.error("Error registering components:", err);
}
