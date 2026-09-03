import { useEffect, useState } from 'preact/hooks';

export function CodeSelector({ selected, onChange }) {
    const onSubmit = (ev) => {
        ev.preventDefault();
        const data = new FormData(ev.currentTarget);
        const code = data.get('code');
        if (!selected.includes(code)) {
            onChange([...selected, code]);
        }
        ev.currentTarget.reset();
    };

    const remove = (code) => {
        const next = selected.filter(c => c !== code);
        onChange(next);
    };

    return (
        <fieldset>
            <legend>Select subfields (codes):</legend>
            <form class="grid" onSubmit={ (ev) => onSubmit(ev) }>
              <input
                  type="text"
                  name="code"
                  placeholder="Choose subfield (code)..."
              />
              <button type="submit"> Add </button>
            </form>
            { selected && <span>
                { selected && selected.map(code => <span>
                    { code } &nbsp;
                    <button type="button" onClick={ () => remove(code) }> Remove </button>
                </span>) }
            </span> }
        </fieldset>
    );
}
