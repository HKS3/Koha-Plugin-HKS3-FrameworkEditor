import type { FieldSettings, NewSubfieldSettings, SubfieldSettings } from './api';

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

export function hiddenToFields(hidden: number) {
    const arr = hiddenMap.find(arr => arr[0] == hidden);
    if (!arr) {
        throw new Error(`Invalid hidden value '${hidden}'`);
    }
    return { opac: !!arr[1], staff: !!arr[2], editor: !!arr[3], collapsed: !!arr[4] };
}

export function fieldsToHidden(opac: boolean, staff: boolean, editor: boolean, collapsed: boolean): number {
    const hidden = hiddenMap.find(
        arr => arr[1] == +opac && arr[2] == +staff && arr[3] == +editor && arr[4] == +collapsed
    )?.[0];

    if (hidden == undefined) {
        throw new Error(`Hidden not found for the given combination`);
    }

    return hidden;
}

export class EditedSettings {
    basic: {
        enabled:      boolean,

        liblibrarian: string,
        libopac:      string,

        repeatable:   boolean,
        mandatory:    boolean,
        important:    boolean,
    }

    advanced: {
        enabled:       boolean,

        defaultValue?: string,
        staff:         boolean,
        opac:          boolean,
        editor:        boolean,
        collapsed:     boolean,
    }

    other: {
        enabled:           boolean,

        authorised_value?: string,
        authtypecode?:     string,
        value_builder?:    string,
    }

    constructor() {
        this.basic = {
            enabled:      true,
            liblibrarian: '',
            libopac:      '',
            repeatable:   false,
            mandatory:    false,
            important:    false,
        };

        this.advanced = {
            enabled:       true,
            staff:         true,
            opac:          true,
            editor:        false,
            collapsed:     false,
        };

        this.other = {
            enabled: true,
        };
    }

    public static fromApiSettings(api: SubfieldSettings): EditedSettings {
        const ret = new EditedSettings();

        ret.basic = {
            enabled:      true,
            liblibrarian: api.liblibrarian,
            libopac:      api.libopac,
            repeatable:   api.repeatable,
            mandatory:    api.mandatory,
            important:    api.important,
        };

        ret.advanced = {
            enabled:      true,
            defaultValue: api.defaultValue,
            ...hiddenToFields(api.hidden),
        };

        ret.other = {
            enabled:          true,
            authorised_value: api.authorised_value,
            authtypecode:     api.authtypecode,
            value_builder:    api.value_builder,
        };

        return ret;
    }

    public toApiSettings(): NewSubfieldSettings {
        let ret: NewSubfieldSettings = {};

        if (this.basic.enabled) {
            ret = {
                ...ret,
                ...this.basic,
            };
        }

        if (this.advanced.enabled) {
            ret.defaultValue = this.advanced.defaultValue;
            ret.hidden = fieldsToHidden(this.advanced.opac, this.advanced.staff, this.advanced.editor, this.advanced.collapsed);
        }

        if (this.other.enabled) {
            ret = {
                ...ret,
                ...this.other,
            };
        }

        return ret;
    }
}

export interface ChangeDescription {
    fields: {
        frameworkcode: string,
        tag: string,
        changes: {
            key:  keyof FieldSettings,
            from: string|boolean|undefined,
            to:   string|boolean|undefined,
        }[],
    }[];
    subfields: {
        frameworkcode: string,
        tag: string,
        code: string,
        changes: string[],
    }[];
    missingFields: {
        frameworkcode: string,
        tag: string,
    }[],
    missingSubfields: string[][];
}

export function describeChanges(
    frameworks: string[],
    fields: string[],
    subfields: string[],
    currentFieldSettings: FieldSettings[],
    newFieldSettings: FieldSettings,
    currentSubfieldSettings: any[],
    newSubfieldSettings: any
): ChangeDescription {
    const seen: { [key: string]: boolean } = {};
    const described: ChangeDescription = {
        fields: [],
        subfields: [],
        missingFields: [],
        missingSubfields: [],
    };

    for (const current of currentFieldSettings) {
        seen[`${current.frameworkcode}:${current.tagfield}`] = true;

        const changes = [];
        const keys: (keyof FieldSettings)[] = [
            'liblibrarian', 'libopac',
            'repeatable', 'mandatory', 'important',
            'authorised_value', 'ind1_defaultvalue', 'ind2_defaultvalue',
        ];
        for (const key of keys) {
            if (current[key] != newFieldSettings[key]) {
                changes.push({
                    key,
                    from: current[key],
                    to: newFieldSettings[key],
                });
            }
        }
        if (changes.length > 0) {
            described.fields.push({
                frameworkcode: current.frameworkcode,
                tag: current.tagfield,
                changes,
            });
        }
    }

    for (const current of currentSubfieldSettings) {
        seen[`${current.frameworkcode}:${current.tag}:${current.code}`] = true;
        const changes = [];

        const basics: { [key: string]: string } = {
            liblibrarian: "Description (staff)",
            libopac: "Description (OPAC)",
            repeatable: "Repeatable",
            mandatory: "Mandatory",
            important: "Important",
        };
        for (const key of Object.keys(basics)) {
            if (key in newSubfieldSettings && current[key] !== newSubfieldSettings[key]) {
                const isEmpty = (value: string|undefined) => {
                    return value === undefined || value === '';
                };
                const old = isEmpty(current[key]) ? '<em>(empty)</em>' : current[key];
                const neu = isEmpty(newSubfieldSettings[key]) ? '<em>(empty)</em>' : newSubfieldSettings[key];
                changes.push(`<strong>${basics[key]}</strong> changes from <strong>${old}</strong> to <strong>${neu}</strong>`);
            }
        }

        if ('hidden' in newSubfieldSettings && current.hidden !== newSubfieldSettings.hidden) {
            const visibility = hiddenToFields(current.hidden);
            const newVisibility = hiddenToFields(newSubfieldSettings.hidden);
            if (visibility.opac != newVisibility.opac) {
                changes.push(`<strong>Opac</strong> visibility changes to <strong>${newVisibility.opac}</strong>`);
            }
            if (visibility.staff != newVisibility.staff) {
                changes.push(`<strong>Staff</strong> visibility changes to <strong>${newVisibility.staff}</strong>`);
            }
            if (visibility.editor != newVisibility.editor) {
                changes.push(`<strong>Editor</strong> visibility changes to <strong>${newVisibility.editor}</strong>`);
            }
            if (visibility.collapsed != newVisibility.collapsed) {
                changes.push(`<strong>Collapsed</strong> visibility changes to <strong>${newVisibility.collapsed}</strong>`);
            }
        }
        if ('value_builder' in newSubfieldSettings && current.value_builder !== newSubfieldSettings.value_builder) {
            changes.push(`<strong>Value builder</strong> changes to <strong>${newSubfieldSettings.value_builder || "none"}</strong> (from ${current.value_builder || "none"})`);
        }
        if ('defaultvalue' in newSubfieldSettings && current.defaultvalue !== newSubfieldSettings.defaultvalue) {
            changes.push(`<strong>Default value</strong> changes to <strong>${newSubfieldSettings.defaultvalue || "none"}</strong> (from ${current.defaultvalue || "none"})`);
        }
        if ('authorised_value' in newSubfieldSettings && current.authorised_value !== newSubfieldSettings.authorised_value) {
            changes.push(`<strong>Authorised value</strong> changes to <strong>${newSubfieldSettings.authorised_value || "none"}</strong> (from ${current.authorised_value || "none"})`);
        }
        if ('authtypecode' in newSubfieldSettings && current.authtypecode !== newSubfieldSettings.authtypecode) {
            changes.push(`<strong>Thesaurus</strong> changes to <strong>${newSubfieldSettings.authtypecode || "none"}</strong> (from ${current.authtypecode || "none"})`);
        }
        if (changes.length > 0) {
            described.subfields.push({
                frameworkcode: current.frameworkcode,
                tag: current.tag,
                code: current.code,
                changes,
            });
        }
    }

    for (const fw of frameworks) {
        for (const f of fields) {
            if (!seen[`${fw}:${f}`]) {
                described.missingFields.push({ frameworkcode: fw, tag: f });
            }
            for (const sf of subfields) {
                if (!seen[`${fw}:${f}:${sf}`]) {
                    described.missingSubfields.push([fw, f, sf]);
                }
            }
        }
    }

    return described;
}
