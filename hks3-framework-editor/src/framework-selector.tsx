import { useEffect, useState } from 'preact/hooks';
import { BASE_URL, HEADERS } from './api.tsx';

export function FrameworkSelector({ selected, onChange }) {
    const [frameworks, setFrameworks] = useState(null);
    const [error, setError] = useState(null);

    useEffect(() => {
        fetch(`${BASE_URL}/frameworks`, { headers: HEADERS }).then((res) => {
            if (!res.ok) throw new Error(`Failed to load frameworks: ${res.status}`);
            return res.json();
        }).then(setFrameworks).catch(err => setError(err.message));
    }, []);

    const toggle = (code: string) => {
        const next = selected.includes(code)
            ? selected.filter(c => c !== code)
            : [...selected, code];
        onChange(next);
    };

    const toggleAll = (checked) => {
        const next = checked
            ? frameworks.map(f => f.frameworkcode)
            : [];
        onChange(next);
    };

    return (
        <fieldset>
            <legend>Apply to framework(s):</legend>
            { error && <div> ${error} </div> }
            { !error && !frameworks && <div> Loading... </div> }
            { frameworks && (
                <div>
                    <input
                        id="all_frameworks"
                        type="checkbox"
                        checked={ frameworks && frameworks.length === selected.length }
                        onChange={ (e) => toggleAll(e.target.checked) }
                    />
                    <label for="all_frameworks">All</label>
                </div>
            ) }
            { frameworks && frameworks.map(fw => (
                <div key={ fw.frameworkcode }>
                    <input
                        id={ `framework_${fw.frameworkcode}` }
                        type="checkbox"
                        checked={ selected.includes(fw.frameworkcode) }
                        onChange={ () => toggle(fw.frameworkcode) }
                    />
                    <label for={ `framework_${fw.frameworkcode}` }> { fw.frameworktext } </label>
                </div>
            )) }
        </fieldset>
    );
}
