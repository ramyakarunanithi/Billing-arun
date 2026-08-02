import dayjs from 'dayjs';

export const seedCustomers = [
  { id: 'c1', name: 'Murugan S', mobile: '9944112233', village: 'Thanjavur' },
  { id: 'c2', name: 'Kaliyaperumal R', mobile: '9884556677', village: 'Pattukkottai' },
  { id: 'c3', name: 'Selvi M', mobile: '9765443322', village: 'Orathanadu' },
];

const d = (offset) => dayjs().subtract(offset, 'day').format('YYYY-MM-DD');

export const seedBills = [
  {
    id: 'b1',
    billNumber: 'AABS-2026-0001',
    customerId: 'c1',
    customerName: 'Murugan S',
    mobile: '9944112233',
    village: 'Thanjavur',
    billDate: d(2),
    machineType: 'Naduvu Machine - 8 Row',
    cropType: 'Paddy',
    acres: 4.5,
    ratePerAcre: 1200,
    extraCharges: 200,
    discount: 0,
    advancePaid: 3000,
    subtotal: 5400,
    grandTotal: 5600,
    balance: 2600,
  },
  // {
  //   id: 'b2',
  //   billNumber: 'AABS-2026-0002',
  //   customerId: 'c2',
  //   customerName: 'Kaliyaperumal R',
  //   mobile: '9884556677',
  //   village: 'Pattukkottai',
  //   billDate: d(6),
  //   machineType: 'Naduvu Machine - 6 Row',
  //   cropType: 'Paddy',
  //   acres: 3,
  //   ratePerAcre: 1100,
  //   extraCharges: 0,
  //   discount: 100,
  //   advancePaid: 3200,
  //   subtotal: 3300,
  //   grandTotal: 3200,
  //   balance: 0,
  // },
  // {
  //   id: 'b3',
  //   billNumber: 'AABS-2026-0003',
  //   customerId: 'c3',
  //   customerName: 'Selvi M',
  //   mobile: '9765443322',
  //   village: 'Orathanadu',
  //   billDate: d(20),
  //   machineType: 'Naduvu Machine - 8 Row',
  //   cropType: 'Paddy',
  //   acres: 6.25,
  //   ratePerAcre: 1200,
  //   extraCharges: 300,
  //   discount: 150,
  //   advancePaid: 5000,
  //   subtotal: 7500,
  //   grandTotal: 7650,
  //   balance: 2650,
  // },
];

export const seedSettings = {
  businessName: 'Arun Agriculture Services',
  address: '18, Samanthipuram Street, Sathanandhal Village, Annamangalam Post, Melmalaiyanur Taluk, Villupuram District - 604210',
  mobile: '8754964954',
  defaultRate: 1200,
  upiId: 'arunagriservices@okaxis',
  logo: '',
};
