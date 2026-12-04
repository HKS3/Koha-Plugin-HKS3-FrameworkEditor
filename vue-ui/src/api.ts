export const BASE_URL = '/api/v1/contrib/hks3_framework_editor';

export function getFrameworks(): Promise<{ frameworkcode: string, frameworktext: string }[]> {
    return fetch(`${BASE_URL}/frameworks`).then((res) => {
        if (!res.ok) throw new Error(`Failed to load frameworks: ${res.status}`);
        return res.json();
    });
}

export interface FieldSettings {
    tagfield: string,
    liblibrarian: string,
    libopac: string,

    repeatable: boolean,
    mandatory: boolean,
    important: boolean,

    authorised_value?: string,
    ind1_defaultvalue: string,
    ind2_defaultvalue: string,
    frameworkcode: string,
}

export const EmptyFieldSettings = {
    tagfield: '',
    liblibrarian: '',
    libopac: '',

    repeatable: false,
    mandatory: false,
    important: false,

    ind1_defaultvalue: '',
    ind2_defaultvalue: '',
    frameworkcode: '',
};

export interface SubfieldSettings {
    frameworkcode: string,
    liblibrarian: string,
    libopac: string,

    repeatable: boolean,
    mandatory: boolean,
    important: boolean,
    defaultValue?: string,

    hidden: number,

    authorised_value?: string,
    authtypecode?: string,
    value_builder?: string,
}

// same as above, but all optional
export interface NewSubfieldSettings {
    liblibrarian?: string,
    libopac?: string,

    repeatable?: boolean,
    mandatory?: boolean,
    important?: boolean,
    defaultValue?: string,

    hidden?: number,

    authorised_value?: string,
    authtypecode?: string,
    value_builder?: string,
}

export function getFieldSettings(
    frameworks: string[],
    tags: string[],
): Promise<FieldSettings[]> {
    const params = new URLSearchParams();
    params.set('frameworks', frameworks.join(','));
    params.set('tags', tags.join(','));

    return fetch(`${BASE_URL}/field_settings?` + params.toString()).then(res => {
        if (!res.ok) throw new Error(`Failed to fetch field settings: ${res.status}`);
        return res.json();
    });
}

export function getSubfieldSettings(
    frameworks: string[],
    tags: string[],
    codes: string[],
): Promise<SubfieldSettings[]> {
    const params = new URLSearchParams();
    params.set('frameworks', frameworks.join(','));
    params.set('tags', tags.join(','));
    params.set('codes', codes.join(','));

    return fetch(`${BASE_URL}/subfield_settings?` + params.toString()).then(res => {
        if (!res.ok) throw new Error(`Failed to fetch subfield settings: ${res.status}`);
        return res.json();
    });
}

export async function setFieldSettings(
    frameworks: string[],
    tag: string,
    settings: FieldSettings,
): Promise<{}> {
    return fetch(`${BASE_URL}/field_settings`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            frameworks,
            tag,
            ...settings,
        }),
    }).then(res => {
        if (!res.ok) throw new Error(`Failed to update subfield settings: ${res.status}`);
        return {};
    });
}

export function setSubfieldSettings(
    frameworks: string[],
    tags: string[],
    codes: string[],
    settings: NewSubfieldSettings,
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

export async function createField(
    frameworkcode: string,
    tagfield:      string,
    settings:      FieldSettings,
): Promise<{}> {
    return fetch(`${BASE_URL}/create_field`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({ ...settings, frameworkcode, tagfield }),
    }).then(res => {
        if (!res.ok) throw new Error(`Failed to create fields: ${res.status}`);
        return {};
    });
}

export async function createSubfield(
    frameworkcode: string,
    tag: string,
    code: string,
    settings: NewSubfieldSettings,
): Promise<{}> {
    return fetch(`${BASE_URL}/create_subfield`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({ ...settings, frameworkcode, tag, code }),
    }).then(res => {
        if (!res.ok) throw new Error(`Failed to create subfields: ${res.status}`);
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
