import { render } from 'preact';
import { useEffect, useState } from 'preact/hooks';
import { FrameworkSelector } from './framework-selector.tsx';
import { TagSelector } from './tag-selector.tsx';
import { CodeSelector } from './code-selector.tsx';
import { SubfieldEditor} from './subfield-editor.tsx';

export function App() {
    const [frameworks, setFrameworks] = useState(["BKS"]);
    const [tag, setTag] = useState('773');
    const [codes, setCodes] = useState(['w']);
    const [settings, setSettings] = useState({});

    return (
        <div style="display: flex; flex-wrap: wrap;">
            <FrameworkSelector
                selected={ frameworks }
                onChange={ setFrameworks }
            />
            <TagSelector
                selected={ tag }
                onChange={ setTag }
            />
            <CodeSelector
                selected={ codes }
                onChange={ setCodes }
            />
            <SubfieldEditor
                selected={ settings }
                onChange={ setSettings }
            />
        </div>
    );
}

render(<App />, document.getElementById('app'));
