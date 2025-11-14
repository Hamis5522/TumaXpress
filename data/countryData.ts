import { Country } from '../types';

export interface PaymentMethod {
    id: string;
    name: string;
    iconUrl?: string;
}

export const COUNTRY_DATA: Record<Country, {
    towns: string[];
    distances: Record<string, Record<string, number>>;
    routes: string[][];
    coords: Record<string, { x: number; y: number }>;
    currency: string;
    paymentMethods: PaymentMethod[];
}> = {
    [Country.UGANDA]: {
        towns: [ 'Arua', 'Busia', 'Busolwe', 'Entebbe', 'Fort Portal', 'Gulu', 'Hoima', 'Iganga', 'Jinja', 'Kabale', 'Kampala', 'Kasese', 'Kisoro', 'Kumi', 'Lira', 'Masaka', 'Mayuge', 'Mbale', 'Mbarara', 'Pallisa', 'Soroti', 'Tororo' ],
        distances: {
            'Kampala': { 'Jinja': 80, 'Masaka': 130, 'Mbarara': 280, 'Entebbe': 40, 'Mbale': 220, 'Gulu': 330, 'Fort Portal': 300, 'Hoima': 200, 'Kabale': 410 },
            'Jinja': { 'Kampala': 80, 'Mbale': 140, 'Tororo': 130, 'Soroti': 240, 'Iganga': 40, 'Mayuge': 20, 'Busia': 100 },
            'Mbarara': { 'Kampala': 280, 'Masaka': 150, 'Kabale': 130, 'Kasese': 140 },
            'Mbale': { 'Jinja': 140, 'Soroti': 100, 'Tororo': 45, 'Busolwe': 40, 'Pallisa': 40, 'Kumi': 60 },
            'Gulu': { 'Kampala': 330, 'Lira': 110, 'Arua': 150 },
            'Masaka': { 'Kampala': 130, 'Mbarara': 150 },
            'Kabale': { 'Mbarara': 130, 'Kisoro': 80 },
            'Tororo': { 'Jinja': 130, 'Mbale': 45, 'Busia': 20, 'Busolwe': 20 },
            'Soroti': { 'Mbale': 100, 'Kumi': 50 },
            'Iganga': { 'Jinja': 40, 'Busia': 60, 'Tororo': 90 },
            'Busia': { 'Jinja': 100, 'Iganga': 60, 'Tororo': 20 },
            'Kisoro': { 'Kabale': 80 },
            'Kumi': { 'Mbale': 60, 'Soroti': 50 },
        },
        routes: [
            ['Kampala', 'Masaka', 'Mbarara', 'Kasese'],
            ['Mbarara', 'Kabale', 'Kisoro'],
            ['Kampala', 'Jinja', 'Mayuge', 'Iganga', 'Mbale', 'Kumi', 'Soroti'],
            ['Iganga', 'Busia', 'Tororo'],
            ['Mbale', 'Pallisa', 'Kumi'],
            ['Tororo', 'Busolwe', 'Mbale'],
            ['Kampala', 'Gulu', 'Lira', 'Arua'],
            ['Kampala', 'Hoima'],
            ['Kampala', 'Entebbe'],
        ],
        coords: {
            'Kampala': { x: 550, y: 450 }, 'Entebbe': { x: 540, y: 480 }, 'Jinja': { x: 630, y: 440 }, 'Mbarara': { x: 380, y: 520 }, 'Gulu': { x: 530, y: 200 }, 'Lira': { x: 600, y: 250 }, 'Mbale': { x: 720, y: 380 }, 'Fort Portal': { x: 350, y: 420 }, 'Arua': { x: 400, y: 150 }, 'Masaka': { x: 480, y: 490 }, 'Soroti': { x: 680, y: 300 }, 'Hoima': { x: 450, y: 350 }, 'Kabale': { x: 320, y: 580 }, 'Kasese': { x: 330, y: 460 }, 'Tororo': { x: 750, y: 420 }, 'Busia': { x: 780, y: 430 }, 'Kisoro': { x: 290, y: 600 }, 'Iganga': { x: 670, y: 430 }, 'Mayuge': { x: 650, y: 435 }, 'Busolwe': { x: 735, y: 400 }, 'Pallisa': { x: 690, y: 360 }, 'Kumi': { x: 700, y: 340 },
        },
        currency: 'UGX',
        paymentMethods: [
            { id: 'momo_ug', name: 'MTN Mobile Money', iconUrl: 'https://www.pngitem.com/pimgs/m/145-1453202_send-mobile-money-now-mtn-mobile-money-ghana.png' },
            { id: 'airtel_ug', name: 'Airtel Money', iconUrl: 'https://brandlogos.net/wp-content/uploads/2022/08/airtel_money-logo_brandlogos.net_al4el.png' },
        ],
    },
    [Country.KENYA]: {
        towns: [ 'Nairobi', 'Mombasa', 'Kisumu', 'Nakuru', 'Eldoret', 'Thika', 'Malindi', 'Kitale', 'Garissa', 'Kakamega', 'Nyeri', 'Lamu' ],
        distances: {
            'Nairobi': { 'Mombasa': 480, 'Nakuru': 160, 'Kisumu': 340, 'Eldoret': 310, 'Thika': 50, 'Nyeri': 150 },
            'Mombasa': { 'Nairobi': 480, 'Malindi': 120, 'Lamu': 340 },
            'Nakuru': { 'Nairobi': 160, 'Eldoret': 150, 'Kisumu': 180 },
            'Eldoret': { 'Nakuru': 150, 'Kitale': 80, 'Kakamega': 50 },
            'Kisumu': { 'Nakuru': 180, 'Kakamega': 50 },
        },
        routes: [
            ['Mombasa', 'Nairobi', 'Nakuru', 'Eldoret', 'Kitale'],
            ['Nairobi', 'Thika', 'Nyeri'],
            ['Nakuru', 'Kisumu', 'Kakamega'],
            ['Mombasa', 'Malindi', 'Lamu'],
        ],
        coords: {
            'Nairobi': { x: 600, y: 450 }, 'Mombasa': { x: 800, y: 550 }, 'Kisumu': { x: 400, y: 400 }, 'Nakuru': { x: 500, y: 420 }, 'Eldoret': { x: 450, y: 350 }, 'Thika': { x: 630, y: 430 }, 'Malindi': { x: 850, y: 500 }, 'Kitale': { x: 420, y: 300 }, 'Garissa': { x: 750, y: 350 }, 'Kakamega': { x: 420, y: 380 }, 'Nyeri': { x: 580, y: 380 }, 'Lamu': { x: 900, y: 480 },
        },
        currency: 'KES',
        paymentMethods: [
            { id: 'mpesa_ke', name: 'M-Pesa', iconUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/15/M-PESA_LOGO-01.svg/1200px-M-PESA_LOGO-01.svg.png' },
            { id: 'airtel_ke', name: 'Airtel Money', iconUrl: 'https://brandlogos.net/wp-content/uploads/2022/08/airtel_money-logo_brandlogos.net_al4el.png' },
        ],
    },
    [Country.TANZANIA]: {
        towns: [ 'Dar es Salaam', 'Mwanza', 'Arusha', 'Dodoma', 'Mbeya', 'Morogoro', 'Tanga', 'Zanzibar City', 'Kigoma', 'Tabora', 'Songea', 'Iringa' ],
        distances: {
            'Dar es Salaam': { 'Dodoma': 450, 'Morogoro': 200, 'Arusha': 630, 'Tanga': 350, 'Mbeya': 840 },
            'Dodoma': { 'Dar es Salaam': 450, 'Arusha': 440, 'Mwanza': 700, 'Tabora': 400 },
            'Mwanza': { 'Dodoma': 700, 'Kigoma': 400 },
            'Arusha': { 'Dar es Salaam': 630, 'Dodoma': 440 },
            'Mbeya': { 'Dar es Salaam': 840, 'Iringa': 250 },
        },
        routes: [
            ['Dar es Salaam', 'Morogoro', 'Dodoma', 'Tabora', 'Kigoma'],
            ['Dodoma', 'Mwanza'],
            ['Dar es Salaam', 'Tanga'],
            ['Morogoro', 'Iringa', 'Mbeya', 'Songea'],
            ['Dar es Salaam', 'Arusha'],
        ],
        coords: {
            'Dar es Salaam': { x: 800, y: 500 }, 'Mwanza': { x: 450, y: 300 }, 'Arusha': { x: 650, y: 350 }, 'Dodoma': { x: 600, y: 450 }, 'Mbeya': { x: 500, y: 580 }, 'Morogoro': { x: 700, y: 480 }, 'Tanga': { x: 780, y: 420 }, 'Zanzibar City': { x: 840, y: 490 }, 'Kigoma': { x: 300, y: 400 }, 'Tabora': { x: 450, y: 420 }, 'Songea': { x: 600, y: 620 }, 'Iringa': { x: 620, y: 550 },
        },
        currency: 'TZS',
        paymentMethods: [
            { id: 'mpesa_tz', name: 'M-Pesa', iconUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/15/M-PESA_LOGO-01.svg/1200px-M-PESA_LOGO-01.svg.png' },
            { id: 'tigo_pesa_tz', name: 'Tigo Pesa', iconUrl: 'https://web.tigo.co.tz/sites/default/files/2022-07/tigo-pesa-logo.png' },
            { id: 'airtel_tz', name: 'Airtel Money', iconUrl: 'https://brandlogos.net/wp-content/uploads/2022/08/airtel_money-logo_brandlogos.net_al4el.png' },
        ],
    },
    [Country.RWANDA]: {
        towns: [ 'Kigali', 'Butare', 'Gisenyi', 'Ruhengeri', 'Gitarama', 'Cyangugu' ],
        distances: {
            'Kigali': { 'Butare': 135, 'Gisenyi': 160, 'Ruhengeri': 95, 'Gitarama': 50 },
            'Butare': { 'Gitarama': 85, 'Cyangugu': 150 },
        },
        routes: [
            ['Gisenyi', 'Ruhengeri', 'Kigali', 'Gitarama', 'Butare'],
            ['Butare', 'Cyangugu'],
        ],
        coords: {
            'Kigali': { x: 500, y: 400 }, 'Butare': { x: 480, y: 500 }, 'Gisenyi': { x: 350, y: 380 }, 'Ruhengeri': { x: 420, y: 350 }, 'Gitarama': { x: 450, y: 420 }, 'Cyangugu': { x: 360, y: 520 },
        },
        currency: 'RWF',
        paymentMethods: [
            { id: 'momo_rw', name: 'MTN Mobile Money', iconUrl: 'https://www.pngitem.com/pimgs/m/145-1453202_send-mobile-money-now-mtn-mobile-money-ghana.png' },
            { id: 'airtel_rw', name: 'Airtel Money', iconUrl: 'https://brandlogos.net/wp-content/uploads/2022/08/airtel_money-logo_brandlogos.net_al4el.png' },
        ],
    },
    [Country.DRC]: {
        towns: [ 'Kinshasa', 'Lubumbashi', 'Goma', 'Bukavu', 'Kisangani', 'Mbuji-Mayi', 'Matadi', 'Likasi' ],
        distances: {
            'Kinshasa': { 'Matadi': 350 },
            'Lubumbashi': { 'Likasi': 120 },
            'Goma': { 'Bukavu': 200 },
        },
        routes: [
            ['Kinshasa', 'Matadi'],
            ['Lubumbashi', 'Likasi'],
            ['Goma', 'Bukavu'],
        ],
        coords: {
            'Kinshasa': { x: 200, y: 500 }, 'Matadi': { x: 150, y: 550 }, 'Lubumbashi': { x: 800, y: 600 }, 'Likasi': { x: 770, y: 580 }, 'Goma': { x: 850, y: 400 }, 'Bukavu': { x: 830, y: 450 }, 'Kisangani': { x: 700, y: 300 }, 'Mbuji-Mayi': { x: 650, y: 500 },
        },
        currency: 'CDF',
        paymentMethods: [
            { id: 'mpesa_drc', name: 'M-Pesa', iconUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/15/M-PESA_LOGO-01.svg/1200px-M-PESA_LOGO-01.svg.png' },
            { id: 'orange_drc', name: 'Orange Money' },
            { id: 'airtel_drc', name: 'Airtel Money', iconUrl: 'https://brandlogos.net/wp-content/uploads/2022/08/airtel_money-logo_brandlogos.net_al4el.png' },
        ],
    },
    [Country.ETHIOPIA]: {
        towns: [ 'Addis Ababa', 'Dire Dawa', 'Gondar', 'Mekelle', 'Hawassa', 'Bahir Dar', 'Jimma' ],
        distances: {
            'Addis Ababa': { 'Dire Dawa': 450, 'Hawassa': 275, 'Bahir Dar': 560, 'Jimma': 350 },
            'Bahir Dar': { 'Gondar': 175 },
        },
        routes: [
            ['Mekelle', 'Gondar', 'Bahir Dar', 'Addis Ababa', 'Hawassa'],
            ['Addis Ababa', 'Dire Dawa'],
            ['Addis Ababa', 'Jimma'],
        ],
        coords: {
            'Addis Ababa': { x: 500, y: 400 }, 'Dire Dawa': { x: 700, y: 380 }, 'Gondar': { x: 400, y: 250 }, 'Mekelle': { x: 520, y: 180 }, 'Hawassa': { x: 520, y: 500 }, 'Bahir Dar': { x: 420, y: 300 }, 'Jimma': { x: 400, y: 450 },
        },
        currency: 'ETB',
        paymentMethods: [
            { id: 'telebirr_et', name: 'Telebirr' },
        ],
    },
    [Country.SOMALIA]: {
        towns: [ 'Mogadishu', 'Hargeisa', 'Kismayo', 'Bosaso', 'Galkayo' ],
        distances: {
            'Mogadishu': { 'Kismayo': 500 },
            'Bosaso': { 'Galkayo': 550 },
        },
        routes: [
            ['Kismayo', 'Mogadishu'],
            ['Galkayo', 'Bosaso'],
            ['Mogadishu', 'Hargeisa']
        ],
        coords: {
            'Mogadishu': { x: 700, y: 500 }, 'Hargeisa': { x: 400, y: 300 }, 'Kismayo': { x: 650, y: 600 }, 'Bosaso': { x: 800, y: 200 }, 'Galkayo': { x: 750, y: 350 },
        },
        currency: 'SOS',
        paymentMethods: [
            { id: 'evcplus_so', name: 'EVCPlus' },
            { id: 'zaad_so', name: 'Zaad' },
        ],
    },
    [Country.SOUTH_SUDAN]: {
        towns: [ 'Juba', 'Wau', 'Malakal', 'Bor', 'Yambio' ],
        distances: {
            'Juba': { 'Bor': 200 },
        },
        routes: [
            ['Juba', 'Bor'],
            ['Juba', 'Yambio'],
            ['Juba', 'Wau']
        ],
        coords: {
            'Juba': { x: 500, y: 500 }, 'Wau': { x: 300, y: 400 }, 'Malakal': { x: 550, y: 200 }, 'Bor': { x: 520, y: 400 }, 'Yambio': { x: 350, y: 520 },
        },
        currency: 'SSP',
        paymentMethods: [
            { id: 'mgurush_ss', name: 'm-GURUSH' },
        ],
    },
    [Country.BURUNDI]: {
        towns: [ 'Bujumbura', 'Gitega', 'Ngozi', 'Muyinga' ],
        distances: {
            'Bujumbura': { 'Gitega': 110, 'Ngozi': 130 },
            'Gitega': { 'Muyinga': 80 },
        },
        routes: [
            ['Bujumbura', 'Gitega', 'Muyinga'],
            ['Bujumbura', 'Ngozi'],
        ],
        coords: {
            'Bujumbura': { x: 400, y: 500 }, 'Gitega': { x: 500, y: 480 }, 'Ngozi': { x: 520, y: 400 }, 'Muyinga': { x: 580, y: 450 },
        },
        currency: 'BIF',
        paymentMethods: [
            { id: 'ecocash_bi', name: 'EcoCash' },
            { id: 'lumicash_bi', name: 'LumiCash' },
        ],
    },
    [Country.NIGERIA]: {
        towns: [ 'Lagos', 'Abuja', 'Kano', 'Ibadan', 'Port Harcourt', 'Kaduna', 'Benin City' ],
        distances: {
            'Lagos': { 'Ibadan': 130, 'Abuja': 750, 'Benin City': 320, 'Port Harcourt': 630 },
            'Abuja': { 'Kano': 450, 'Kaduna': 200 },
        },
        routes: [
            ['Lagos', 'Ibadan', 'Benin City'],
            ['Lagos', 'Abuja'],
            ['Abuja', 'Kaduna', 'Kano'],
            ['Benin City', 'Port Harcourt'],
        ],
        coords: {
            'Lagos': { x: 300, y: 550 }, 'Ibadan': { x: 320, y: 500 }, 'Abuja': { x: 500, y: 400 }, 'Kano': { x: 520, y: 250 }, 'Port Harcourt': { x: 450, y: 600 }, 'Kaduna': { x: 510, y: 320 }, 'Benin City': { x: 380, y: 560 },
        },
        currency: 'NGN',
        paymentMethods: [
            { id: 'opay_ng', name: 'OPay' },
            { id: 'paga_ng', name: 'Paga' },
        ],
    },
    [Country.GHANA]: {
        towns: [ 'Accra', 'Kumasi', 'Tamale', 'Takoradi', 'Cape Coast' ],
        distances: {
            'Accra': { 'Kumasi': 250, 'Takoradi': 220, 'Cape Coast': 150 },
            'Kumasi': { 'Tamale': 400 },
        },
        routes: [
            ['Takoradi', 'Cape Coast', 'Accra'],
            ['Accra', 'Kumasi', 'Tamale'],
        ],
        coords: {
            'Accra': { x: 500, y: 550 }, 'Kumasi': { x: 450, y: 450 }, 'Tamale': { x: 480, y: 300 }, 'Takoradi': { x: 350, y: 580 }, 'Cape Coast': { x: 420, y: 570 },
        },
        currency: 'GHS',
        paymentMethods: [
            { id: 'momo_gh', name: 'MTN Mobile Money', iconUrl: 'https://www.pngitem.com/pimgs/m/145-1453202_send-mobile-money-now-mtn-mobile-money-ghana.png' },
            { id: 'vodafone_gh', name: 'Vodafone Cash' },
            { id: 'airteltigo_gh', name: 'AirtelTigo Money' },
        ],
    }
};