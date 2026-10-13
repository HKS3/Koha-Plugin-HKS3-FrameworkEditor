import { useEffect, useState } from 'preact/hooks';
import { getAuthorisedValues, getAuthTypeCodes, getValueBuilders } from './api.tsx';
import './subfield-editor.css'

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

export function hiddenToFields(hidden) {
    const arr = hiddenMap.find(arr => arr[0] == hidden);
    return { opac: arr[1], staff: arr[2], editor: arr[3], collapsed: arr[4] };
}

export function fieldsToHidden(opac, staff, editor, collapsed) {
    return hiddenMap.find(
        arr => arr[1] == +opac && arr[2] == +staff && arr[3] == +editor && arr[4] == +collapsed
    )[0];
}

export function SubfieldEditor({
    canLoadFromFramework,
    cannotLoadReason,
    settings,
    onChange,
    onLoadFromFramework
}) {
    const [valueBuilders, setValueBuilders] = useState(null);
    const [authorisedValues, setAuthorisedValues] = useState(null);
    const [authTypeCodes, setAuthTypeCodes] = useState(null);
    const [error, setError] = useState(null);

    useEffect(() => {
        getValueBuilders().then(setValueBuilders).catch(err => setError(err.message));
        getAuthorisedValues().then(setAuthorisedValues).catch(err => setError(err.message));
        getAuthTypeCodes().then(setAuthTypeCodes).catch(err => setError(err.message));
    }, []);

    const update = (key, value) => {
        const next = {
            ...settings,
            [key]: value,
        };
        next.hidden = fieldsToHidden(next.opac, next.staff, next.editor, next.collapsed);
        onChange(next);
    };

    return <fieldset>
        <legend>
            Subfield settings:
        </legend>
        <div>
            <button type="button"
                disabled={ !canLoadFromFramework }
                title={ cannotLoadReason }
                onClick={ () => onLoadFromFramework() }
            >
                Load from framework
            </button>
            { !canLoadFromFramework && <div style="font-size: x-small;">
                Unavailable: { cannotLoadReason }
            </div> }
        </div>
        <details id="basicDetails" open>
            <summary> Basic constraints </summary>
            <div class="grid">
                <label for="liblibrarian"> Description (staff) </label>
                <input id="liblibrarian" type="text"
                    value={ settings.liblibrarian }
                    onChange={ (e) => update('liblibrarian', e.target.value) }
                />

                <label for="libopac"> Description (OPAC) </label>
                <input id="libopac" type="text"
                    value={ settings.libopac }
                    onChange={ (e) => update('libopac', e.target.value) }
                />

                <label for="repeatable"> Repeatable </label>
                <input id="repeatable" type="checkbox"
                    checked={ settings.repeatable }
                    onChange={ (e) => update('repeatable', e.target.checked) }
                />

                <label for="mandatory"> Mandatory </label>
                <input id="mandatory" type="checkbox"
                    checked={ settings.mandatory }
                    onChange={ (e) => update('mandatory', e.target.checked) }
                />

                <label for="important"> Important </label>
                <input id="important" type="checkbox"
                    checked={ settings.important }
                    onChange={ (e) => update('important', e.target.checked) }
                />
            </div>
        </details>

        <details id="advancedDetails" open>
            <summary> Advanced constraints </summary>
            <div class="grid">
                <label for="defaultvalue"> Default value </label>
                <input id="defaultvalue" type="text"
                    value={ settings.defaultvalue }
                    onChange={ (e) => update('defaultvalue', e.target.value) }
                />

                <label for="staff"> Visible in Staff </label>
                <input id="staff" type="checkbox"
                    checked={ settings.staff }
                    onChange={ (e) => update('staff', e.target.checked) }
                />

                <label for="opac"> Visible in OPAC </label>
                <input id="opac" type="checkbox"
                    checked={ settings.opac }
                    onChange={ (e) => update('opac', e.target.checked) }
                />

                <label for="editor"> Visible in Editor </label>
                <input id="editor" type="checkbox"
                    checked={ settings.editor }
                    onChange={ (e) => update('editor', e.target.checked) }
                />

                <label for="collapsed"> Collapsed </label>
                <input id="collapsed" type="checkbox"
                    checked={ settings.collapsed }
                    onChange={ (e) => update('collapsed', e.target.checked) }
                />
            </div>
        </details>

        <details id="otherDetails" open>
            <summary> Other options </summary>
            <div class="grid">
                <label for="authorised_value"> Authorised value </label>
                <select
                    id="authorised_value"
                    disabled={ !authorisedValues }
                    value={ settings.authorised_value }
                    onChange={ (e) => update('authorised_value', e.target.value) }
                >
                    { !authorisedValues && <option> Loading... </option> }
                    { authorisedValues?.map(av => <option value={ av }> { av } </option>) }
                </select>

                <label for="authtypecode"> Thesaurus </label>
                <select
                    id="authtypecode"
                    disabled={ !authTypeCodes }
                    value={ settings.authtypecode }
                    onChange={ (e) => update('authtypecode', e.target.value) }
                >
                    { !authTypeCodes && <option> Loading... </option> }
                    { authTypeCodes?.map(atc => <option value={ atc }> { atc } </option>) }
                </select>

                <label for="valueBuilder"> Value builder </label>
                <select
                    id="valueBuilder"
                    disabled={ !valueBuilders }
                    value={ settings.value_builder }
                    onChange={ (e) => update('value_builder', e.target.value) }
                >
                    { !valueBuilders && <option> Loading... </option> }
                    { valueBuilders?.map(vb => <option value={ vb }> { vb } </option>) }
                </select>
            </div>
        </details>
    </fieldset>
}
