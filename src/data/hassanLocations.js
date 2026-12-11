/**
 * Official Farm Cart Product Categories & Hassan Service Area Configuration
 */

export const OFFICIAL_CATEGORIES = [
  'Vegetables',
  'Fruits',
  'Milk and Dairy',
  'Eggs and Poultry',
  'Grains and Cereals',
  'Pulses and Lentils',
  'Spices and Condiments',
  'Honey and Natural Products',
  'Homemade Products',
  'Flowers and Plants',
];

export const HASSAN_SERVICE_AREAS = [
  { town: 'Hassan', district: 'Hassan', state: 'Karnataka', pinCodes: ['573201', '573202'], lat: 13.0033, lng: 76.1004 },
  { town: 'Belur', district: 'Hassan', state: 'Karnataka', pinCodes: ['573115'], lat: 13.1623, lng: 75.8650 },
  { town: 'Alur', district: 'Hassan', state: 'Karnataka', pinCodes: ['573213'], lat: 12.9765, lng: 75.9936 },
  { town: 'Arsikere', district: 'Hassan', state: 'Karnataka', pinCodes: ['573103'], lat: 13.3143, lng: 76.2562 },
  { town: 'Sakleshpur', district: 'Hassan', state: 'Karnataka', pinCodes: ['573134'], lat: 12.9442, lng: 75.7866 },
  { town: 'Channarayapatna', district: 'Hassan', state: 'Karnataka', pinCodes: ['573116'], lat: 12.9056, lng: 76.3886 },
  { town: 'Holenarasipura', district: 'Hassan', state: 'Karnataka', pinCodes: ['573211'], lat: 12.7850, lng: 76.2435 },
  { town: 'Arkalgud', district: 'Hassan', state: 'Karnataka', pinCodes: ['573102'], lat: 12.7689, lng: 76.0574 },
];

export const ORDER_STATUS_TIMELINE = [
  { key: 'order_placed', label: 'Order Placed' },
  { key: 'payment_pending', label: 'Payment Pending' },
  { key: 'payment_verified', label: 'Payment Verified' },
  { key: 'order_confirmed', label: 'Order Confirmed' },
  { key: 'processing', label: 'Processing' },
  { key: 'packed', label: 'Packed' },
  { key: 'out_for_delivery', label: 'Out for Delivery' },
  { key: 'delivered', label: 'Delivered' },
];
