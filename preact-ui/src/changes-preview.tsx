import { useEffect, useState } from 'preact/hooks';
import { hiddenToFields } from './subfield-editor.tsx';

interface ChangeDescription {
    subfields: {
        frameworkcode: string,
        tag: string,
        code: string,
        changes: string[],
    }[];
    missing: any[];
}

export function describeChanges(frameworks, fields, subfields, currentSettings: any[], newSettings: any): ChangeDescription {
    const seen = {};
    const described: ChangeDescription = {
        subfields: [],
        missing: [],
    };
  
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
  
export function ChangesPreview({ changes, onApply, onPreview }) {
    return (
        <fieldset>
            <legend>Changes preview:</legend>

            <div>
              <button
                type='button'
                class='btn btn-secondary'
                onClick={ () => onPreview() }
              >
                Preview changes
              </button>
            </div>

            { changes?.subfields && changes.subfields.map(desc => <div>
                <h5>
                    Settings change in subfield <strong> {desc.tag}_{desc.code}</strong>
                    { desc.frameworkcode && <span> in framework <strong>{desc.frameworkcode}</strong>:</span> }
                    { !desc.frameworkcode && <span> in <strong>Default framework</strong>:</span> }
                    <ul>
                        { desc.changes.map(change => <li dangerouslySetInnerHTML={{ __html: change }} />) }
                    </ul>
                </h5>
            </div>) }

            { changes?.missing?.length > 0 && <div>
                <h5> Missing (sub)fields: </h5>
                <ul>
                { changes.missing.map(desc => <li>
                    { desc.length > 2 ? 'Subfield ' : 'Field ' }
                    <strong>{ desc[1] }{ desc[2] ? `_${desc[2]}` : ' (all selected subfields)' }</strong>
                    { desc[0] && <span> in framework <strong>{ desc[0] }</strong> </span> }
                    { !desc[0] && <span> in <strong>Default framework</strong> </span> }
                </li>) }
                </ul>
            </div> }

            { (changes?.subfields.length == 0 && changes?.missing.length == 0) && <span> No changes needed </span> }

            { (changes?.subfields.length > 0) && <div>
              <button
                type='button'
                class='btn btn-primary'
                onClick={ () => onApply() }
              >
                Apply changes
              </button>
            </div> }
        </fieldset>
    );
}
