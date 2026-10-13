import { render } from 'preact';
import { useEffect, useState } from 'preact/hooks';
import { FrameworkSelector } from './framework-selector.tsx';
import { TagSelector } from './tag-selector.tsx';
import { CodeSelector } from './code-selector.tsx';
import { SubfieldEditor, hiddenToFields } from './subfield-editor.tsx';
import { ChangesPreview, describeChanges } from './changes-preview.tsx';
import { getSubfieldSettings, setSubfieldSettings } from './api.tsx';

export function App() {
    const [frameworks, setFrameworks] = useState(['BKS']);
    const [tag, setTag] = useState('856');
    const [codes, setCodes] = useState(['u']);
    const [settings, setSettings] = useState({});
    const [canLoadFromFramework, setCanLoadFromFramework] = useState(false);
    const [cannotLoadReason, setCannotLoadReason] = useState(null);
    const [changes, setChanges] = useState(null);

    useEffect(() => {
        setChanges(null);
    }, [frameworks, tag, codes, settings]);

    useEffect(() => {
        if (frameworks.length == 1 && codes.length == 1) {
            setCanLoadFromFramework(true);
        } else {
            setCanLoadFromFramework(false);
            setCannotLoadReason('Only one framework and one subfield code can be selected');
        }
    }, [frameworks, codes]);

    const loadSettingsFromFramework = () => {
        getSubfieldSettings(frameworks, [tag], codes).then(s => {
            if (s.length == 1) {
                setSettings({
                    ...s[0],
                    ...hiddenToFields(s[0].hidden),
                });
            } else if (s.length == 0) {
                setCanLoadFromFramework(false);
                setCannotLoadReason('No subfields found');
            } else {
                setCanLoadFromFramework(false);
                setCannotLoadReason('Fatal error: multiple subfields found (see logs)');
                console.error(s);
            }
        }).catch(err => {
            setCanLoadFromFramework(false);
            setCannotLoadReason('Fatal error: see logs');
            console.error(err.message);
        });
    };

    const previewChanges = () => {
        getSubfieldSettings(frameworks, [tag], codes).then(currentSettings => {
            setChanges(describeChanges(frameworks, [tag], codes, currentSettings, settings));
        });
    };

    const applyChanges = () => {
        setSubfieldSettings(frameworks, [tag], codes, settings).then(
            () => previewChanges()
        ).catch(err => {
            console.error(err.message);
        });
    };

    return (
        <div style="display: flex; flex-direction: column; align-items: center; gap: 5px;">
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
                    canLoadFromFramework={ canLoadFromFramework }
                    cannotLoadReason={ cannotLoadReason }
                    settings={ settings }
                    onChange={ setSettings }
                    onLoadFromFramework={ () => loadSettingsFromFramework() }
                />
            </div>
            <div>
                <ChangesPreview
                    changes={ changes }
                    onPreview={ () => previewChanges() }
                    onApply={ () => applyChanges() }
                />
            </div>
        </div>
    );
}

render(<App />, document.getElementById('app'));
