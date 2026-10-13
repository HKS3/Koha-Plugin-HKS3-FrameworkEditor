export const BASE_URL = '/api/v1/contrib/hks3_framework_editor';

export function getFrameworks(): Promise<{ frameworkcode: string, frameworktext: string }[]> {
    return fetch(`${BASE_URL}/frameworks`).then((res) => {
        if (!res.ok) throw new Error(`Failed to load frameworks: ${res.status}`);
        return res.json();
    });
}

export function getSubfieldSettings(
    frameworks: string[],
    tags: string[],
    codes: string[],
): Promise<any> {
    const params = new URLSearchParams();
    params.set('frameworks', frameworks.join(','));
    params.set('tags', tags.join(','));
    params.set('codes', codes.join(','));

    return fetch(`${BASE_URL}/subfield_settings?` + params.toString()).then(res => {
        if (!res.ok) throw new Error(`Failed to fetch subfield settings: ${res.status}`);
        return res.json();
    });
}

export function setSubfieldSettings(
    frameworks: string[],
    tags: string[],
    codes: string[],
    settings: any,
): Promise<{}> {
    return fetch(`${BASE_URL}/subfield_settings`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            frameworks,
            tags,
            codes,
            ...settings,
        }),
    }).then(res => {
        if (!res.ok) throw new Error(`Failed to update subfield settings: ${res.status}`);
        return {};
    });
}

export function getTags(): Promise<{ [tag: string]: string }> {
    return fetch(`${BASE_URL}/tags`).then((res) => {
        if (!res.ok) throw new Error(`Failed to tag descriptions: ${res.status}`);
        return res.json();
    });
}

export function getValueBuilders(): Promise<string[]> {
    return fetch(`${BASE_URL}/value_builders`).then((res) => {
        if (!res.ok) throw new Error(`Failed to load value_builders: ${res.status}`);
        return res.json();
    });
}

export function getAuthorisedValues(): Promise<string[]> {
    return fetch(`${BASE_URL}/authorised_values`).then((res) => {
        if (!res.ok) throw new Error(`Failed to load authorised_values: ${res.status}`);
        return res.json();
    });
}

export function getAuthTypeCodes(): Promise<string[]> {
    return fetch(`${BASE_URL}/authtypecodes`).then((res) => {
        if (!res.ok) throw new Error(`Failed to load authtypecodes: ${res.status}`);
        return res.json();
    });
}
