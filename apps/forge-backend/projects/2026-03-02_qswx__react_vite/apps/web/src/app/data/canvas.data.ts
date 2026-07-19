export const initialCanvasData = [
  {
    type: 'Navbar',
    props: {
      title: 'Staks Dashboard',
      logo: '/logo.svg',
      menuItems: [
        { label: 'Home', href: '/' },
        { label: 'Dashboard', href: '/dashboard' },
        { label: 'Analytics', href: '/analytics' },
        { label: 'Settings', href: '/settings' },
      ],
    },
    styles: {
      position: 'absolute',
      top: 0,
      left: 0,
      width: '100%',
      height: '64px',
      backgroundColor: '#ffffff',
      boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
      zIndex: 1000,
    },
    interactions: [
      {
        trigger: 'onClick',
        binding: 'navigate',
        target: '/dashboard',
      },
    ],
  },
  {
    type: 'Card',
    props: {
      title: 'Welcome to Staks',
      description: 'Transform your data into actionable insights.',
      image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71',
    },
    styles: {
      position: 'absolute',
      top: '80px',
      left: '20px',
      width: '300px',
      height: '200px',
      borderRadius: '12px',
      overflow: 'hidden',
    },
    interactions: [
      {
        trigger: 'onClick',
        binding: 'updateStore',
        target: 'selectedCard',
        payload: { id: 1 },
      },
    ],
  },
  {
    type: 'StatsCard',
    props: {
      title: 'Active Users',
      value: '1,234',
      change: '+12%',
      icon: 'Users',
    },
    styles: {
      position: 'absolute',
      top: '80px',
      left: '340px',
      width: '200px',
      height: '120px',
      backgroundColor: '#ffffff',
      borderRadius: '8px',
      padding: '16px',
      boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
    },
  },
  {
    type: 'DataTable',
    props: {
      columns: [
        { key: 'id', label: 'ID' },
        { key: 'name', label: 'Name' },
        { key: 'status', label: 'Status' },
      ],
      data: [
        { id: 1, name: 'Project Alpha', status: 'Active' },
        { id: 2, name: 'Project Beta', status: 'Pending' },
      ],
    },
    styles: {
      position: 'absolute',
      top: '300px',
      left: '20px',
      width: '600px',
      height: '300px',
      backgroundColor: '#ffffff',
      borderRadius: '8px',
      padding: '16px',
      boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
    },
  },
]