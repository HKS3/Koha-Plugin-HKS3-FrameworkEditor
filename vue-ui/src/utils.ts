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
    return { opac: arr[1], staff: arr[2], editor: arr[3], collapsed: arr[4] };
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


export interface ChangeDescription {
    subfields: {
        frameworkcode: string,
        tag: string,
        code: string,
        changes: string[],
    }[];
    missing: any[];
}

export function describeChanges(frameworks: string[], fields: string[], subfields: string[], currentSettings: any[], newSettings: any): ChangeDescription {
    const seen: { [key: string]: boolean } = {};
    const described: ChangeDescription = {
        subfields: [],
        missing: [],
    };

    for (const current of currentSettings) {
        seen[`${current.frameworkcode}:${current.tag}`] = true;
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
            if (key in newSettings && current[key] !== newSettings[key]) {
                const isEmpty = (value: string|undefined) => {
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
        if ('defaultvalue' in newSettings && current.defaultvalue !== newSettings.defaultvalue) {
            changes.push(`<strong>Default value</strong> changes to <strong>${newSettings.defaultvalue || "none"}</strong> (from ${current.defaultvalue || "none"})`);
        }
        if ('authorised_value' in newSettings && current.authorised_value !== newSettings.authorised_value) {
            changes.push(`<strong>Authorised value</strong> changes to <strong>${newSettings.authorised_value || "none"}</strong> (from ${current.authorised_value || "none"})`);
        }
        if ('authtypecode' in newSettings && current.authtypecode !== newSettings.authtypecode) {
            changes.push(`<strong>Thesaurus</strong> changes to <strong>${newSettings.authtypecode || "none"}</strong> (from ${current.authtypecode || "none"})`);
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
                described.missing.push([fw, f]);
            } else {
                for (const sf of subfields) {
                    if (!seen[`${fw}:${f}:${sf}`]) {
                        described.missing.push([fw, f, sf]);
                    }
                }
            }
        }
    }

    return described;
}
