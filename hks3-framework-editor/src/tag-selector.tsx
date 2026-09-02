import { useEffect, useState } from 'preact/hooks';
import { BASE_URL, HEADERS } from './api.tsx';

export function TagSelector({ selected, onChange }) {
    const [tagDescriptions, setTagDescriptions] = useState({});
    const [error, setError] = useState(null);

    useEffect(() => {
        fetch(`${BASE_URL}/tags`, { headers: HEADERS }).then((res) => {
            if (!res.ok) throw new Error(`Failed to load tag descriptions: ${res.status}`);
            return res.json();
        }).then(setTagDescriptions).catch(err => setError(err.message));
    }, []);

    const onSubmit = (ev) => {
        ev.preventDefault();
        const data = new FormData(ev.currentTarget);
        const tag = data.get('tag');
        onChange(tag);
        ev.currentTarget.reset();
    };

    return (
        <fieldset>
            <legend>Select field (tag):</legend>
            <form onSubmit={ (ev) => onSubmit(ev) }>
              <input
                  type="search"
                  name="tag"
                  list="tagDescriptions"
                  placeholder="Choose field (tag)..."
              />
              <button type="submit"> Add </button>
            </form>
            <datalist id="tagDescriptions">
              { Object.keys(tagDescriptions).map(t => (
                <option value={ t }> { t } { tagDescriptions[t] } </option>
              )) }
            </datalist>
            { error && <div> { error } </div> }
            { selected && <span>
                { selected }
                { tagDescriptions && tagDescriptions[selected] && <span>{ `(${tagDescriptions[selected]})` }</span> }
                <button type="button" onClick={ () => onChange(null) }> Remove </button>
            </span> }
        </fieldset>
    );
}
