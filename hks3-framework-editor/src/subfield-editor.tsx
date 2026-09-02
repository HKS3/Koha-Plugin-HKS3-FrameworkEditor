import { useEffect, useState } from 'preact/hooks';
import './subfield-editor.css'

export function SubfieldEditor({ settings, onChange }) {
    return <fieldset>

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
    </fieldset>
}
