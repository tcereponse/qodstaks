import { Trigger, LogicBindingType } from '../types/ui-project';

export type ComponentType =
    | 'Button'
    | 'TextInput'
    | 'Input'
    | 'Badge'
    | 'Avatar'
    | 'Card'
    | 'Alert'
    | 'Progress'
    | 'ProgressBar'
    | 'Stepper'
    | 'Tabs'
    | 'Navigation'
    | 'Navbar'
    | 'DataTable'
    | 'PricingCard'
    | 'DashboardLayout'
    | 'EcommerceLayout'
    | 'ProductCard'
    | 'SideCart'
    | 'CartDrawer'
    | 'KpiCard'
    | 'StatsCard'
    | 'AuthForm'
    | 'Container'
    | 'ContainerLayout'
    | 'Header'
    | 'HeaderTypography'
    | 'Text'
    | 'TextTypography'
    | 'Image'
    | 'ImageBlock';

export type ComponentCapabilities = {
    triggers: Trigger[];
    bindings: LogicBindingType[];
};

export const CAPABILITIES_BY_COMPONENT: Record<ComponentType, ComponentCapabilities> = {
    // === Atoms ===
    Button: {
        triggers: ['onClick', 'onPress', 'onHover', 'onMount'],
        bindings: ['navigate', 'openUrl', 'openModal', 'openDrawer', 'openDropdown', 'callAction', 'submitForm', 'download', 'upload', 'toggleState', 'updateStore', 'showNotification', 'copyToClipboard', 'share', 'scrollTo', 'animate', 'authLogin', 'authLogout', 'authSignup'],
    },
    TextInput: {
        triggers: ['onChange', 'onInput', 'onBlur', 'onFocus', 'onMount'],
        bindings: ['updateStore', 'setFilter', 'fetchData', 'validateForm', 'toggleState', 'showNotification'],
    },
    Input: {
        triggers: ['onChange', 'onInput', 'onBlur', 'onFocus', 'onMount'],
        bindings: ['updateStore', 'setFilter', 'fetchData', 'validateForm', 'toggleState', 'showNotification'],
    },
    Badge: {
        triggers: ['onClick', 'onHover'],
        bindings: ['navigate', 'setFilter', 'toggleState', 'showNotification'],
    },
    Avatar: {
        triggers: ['onClick', 'onHover'],
        bindings: ['openDropdown', 'navigate', 'authLogout', 'toggleState'],
    },

    // === Molecules ===
    Card: {
        triggers: ['onClick', 'onHover', 'onMount'],
        bindings: ['navigate', 'openModal', 'openDrawer', 'callAction', 'toggleState', 'animate'],
    },
    Alert: {
        triggers: ['onMount', 'onClick'],
        bindings: ['showNotification', 'navigate', 'toggleState', 'callAction'],
    },
    Progress: {
        triggers: ['onMount', 'onChange'],
        bindings: ['fetchData', 'updateStore', 'showNotification'],
    },
    ProgressBar: {
        triggers: ['onMount', 'onChange'],
        bindings: ['fetchData', 'updateStore', 'showNotification'],
    },
    Stepper: {
        triggers: ['onChange', 'onMount'],
        bindings: ['navigate', 'updateStore', 'validateForm', 'submitForm'],
    },
    Tabs: {
        triggers: ['onTabChange', 'onMount'],
        bindings: ['navigate', 'fetchData', 'toggleState', 'updateStore'],
    },

    // === Organisms ===
    Navigation: {
        triggers: ['onClick', 'onMount'],
        bindings: ['navigate', 'openDrawer', 'toggleState', 'authLogout', 'openModal', 'callAction'],
    },
    Navbar: {
        triggers: ['onClick', 'onMount'],
        bindings: ['navigate', 'openDrawer', 'toggleState', 'authLogout', 'openModal', 'callAction'],
    },
    DataTable: {
        triggers: ['onMount', 'onRowClick', 'onRowAction', 'onChange'],
        bindings: ['fetchData', 'mutateData', 'setFilter', 'setSort', 'setPagination', 'navigate', 'openModal', 'openDrawer', 'download', 'showNotification', 'toggleState'],
    },
    PricingCard: {
        triggers: ['onClick', 'onHover', 'onMount'],
        bindings: ['navigate', 'openModal', 'callAction', 'updateStore', 'showNotification'],
    },

    // === Templates ===
    DashboardLayout: {
        triggers: ['onMount'],
        bindings: ['fetchData', 'toggleState', 'updateStore', 'navigate'],
    },
    EcommerceLayout: {
        triggers: ['onMount'],
        bindings: ['fetchData', 'setFilter', 'setSort', 'updateStore', 'navigate'],
    },

    // === E-commerce ===
    ProductCard: {
        triggers: ['onClick', 'onHover'],
        bindings: ['navigate', 'openModal', 'updateStore', 'showNotification', 'toggleState'],
    },
    SideCart: {
        triggers: ['onMount', 'onClick'],
        bindings: ['updateStore', 'navigate', 'callAction', 'showNotification', 'toggleState'],
    },
    CartDrawer: {
        triggers: ['onMount', 'onClick'],
        bindings: ['updateStore', 'navigate', 'callAction', 'showNotification', 'toggleState'],
    },

    // === SaaS ===
    KpiCard: {
        triggers: ['onClick', 'onMount'],
        bindings: ['fetchData', 'navigate', 'updateStore', 'animate', 'showNotification'],
    },
    StatsCard: {
        triggers: ['onClick', 'onMount'],
        bindings: ['fetchData', 'navigate', 'updateStore', 'animate', 'showNotification'],
    },
    AuthForm: {
        triggers: ['onSubmit', 'onMount'],
        bindings: ['authLogin', 'authSignup', 'authForgotPassword', 'validateForm', 'submitForm', 'showNotification', 'navigate', 'updateStore'],
    },

    // === Legacy (Basics) ===
    Container: {
        triggers: ['onMount'],
        bindings: ['fetchData', 'toggleState', 'updateStore'],
    },
    ContainerLayout: {
        triggers: ['onMount'],
        bindings: ['fetchData', 'toggleState', 'updateStore'],
    },
    Header: {
        triggers: ['onClick', 'onMount'],
        bindings: ['navigate', 'openModal', 'openDrawer', 'toggleState', 'showNotification'],
    },
    HeaderTypography: {
        triggers: ['onClick', 'onMount'],
        bindings: ['navigate', 'openModal', 'openDrawer', 'toggleState', 'showNotification'],
    },
    Text: {
        triggers: ['onClick', 'onHover'],
        bindings: ['navigate', 'openModal', 'openUrl', 'copyToClipboard', 'showNotification'],
    },
    TextTypography: {
        triggers: ['onClick', 'onHover'],
        bindings: ['navigate', 'openModal', 'openUrl', 'copyToClipboard', 'showNotification'],
    },
    Image: {
        triggers: ['onClick', 'onHover', 'onLoad'],
        bindings: ['openLightbox', 'navigate', 'openModal', 'openUrl', 'playMedia', 'showNotification'],
    },
    ImageBlock: {
        triggers: ['onClick', 'onHover', 'onLoad'],
        bindings: ['openLightbox', 'navigate', 'openModal', 'openUrl', 'playMedia', 'showNotification'],
    },
};
