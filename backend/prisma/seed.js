import '../src/config/env.js';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

/**
 * Hippocrates Dental — development seed
 *
 * Creates a full, realistic dataset for local development and QA:
 *   - platform ADMIN
 *   - 3 clinics, each with a CLINIC owner, settings, working hours, treatment categories
 *   - DOCTOR accounts with weekly schedules and specialisations
 *   - PATIENT accounts linked (by email) to patient cards in clinics
 *   - PARTNER accounts (one active, one pending approval)
 *   - past and upcoming appointments, notifications, chats, daily advice
 *
 * The seed is idempotent: it wipes all data first. It refuses to run in production.
 * Run:  npm run db:seed   (or: npm run db:reset — recreates the DB and seeds it)
 */

const prisma = new PrismaClient();

if (process.env.NODE_ENV === 'production') {
  console.error('❌ Refusing to seed: NODE_ENV=production');
  process.exit(1);
}

// ---------------------------------------------------------------------------
// Credentials (development only — documented in README / CREDENTIALS.md)
// ---------------------------------------------------------------------------
export const PASSWORDS = {
  ADMIN: 'Admin@2026',
  CLINIC: 'Clinic@2026',
  DOCTOR: 'Doctor@2026',
  PATIENT: 'Patient@2026',
  PARTNER: 'Partner@2026',
};

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Deterministic PRNG so every seed produces the same dataset */
let rngState = 20260101;
function rand() {
  rngState = (rngState * 1664525 + 1013904223) % 4294967296;
  return rngState / 4294967296;
}
const pick = arr => arr[Math.floor(rand() * arr.length)];
const randInt = (min, max) => min + Math.floor(rand() * (max - min + 1));

function dayOffset(days, hours = 0, minutes = 0) {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + days);
  d.setHours(hours, minutes, 0, 0);
  return d;
}

const DEFAULT_WORKING_HOURS = {
  monday: { isOpen: true, open: '09:00', close: '19:00' },
  tuesday: { isOpen: true, open: '09:00', close: '19:00' },
  wednesday: { isOpen: true, open: '09:00', close: '19:00' },
  thursday: { isOpen: true, open: '09:00', close: '19:00' },
  friday: { isOpen: true, open: '09:00', close: '19:00' },
  saturday: { isOpen: true, open: '10:00', close: '15:00' },
  sunday: { isOpen: false, open: null, close: null },
};

const TREATMENT_CATEGORIES = [
  { key: 'therapy', name: 'Терапевтическая стоматология', defaultDuration: 45, color: '#3B82F6', description: 'Лечение кариеса, пульпита, реставрации' },
  { key: 'surgery', name: 'Хирургическая стоматология', defaultDuration: 60, color: '#EF4444', description: 'Удаление зубов, хирургические вмешательства' },
  { key: 'ortho', name: 'Ортодонтия', defaultDuration: 30, color: '#8B5CF6', description: 'Брекеты, элайнеры, исправление прикуса' },
  { key: 'implant', name: 'Имплантология', defaultDuration: 90, color: '#F59E0B', description: 'Установка дентальных имплантов' },
  { key: 'hygiene', name: 'Профессиональная гигиена', defaultDuration: 40, color: '#10B981', description: 'Чистка, Air Flow, отбеливание' },
  { key: 'prosthetics', name: 'Ортопедия и протезирование', defaultDuration: 60, color: '#EC4899', description: 'Коронки, виниры, протезы' },
];

const SERVICES = {
  therapy: { reasons: ['Лечение кариеса', 'Пломбирование зуба', 'Лечение пульпита', 'Боль в зубе'], price: [15000, 45000] },
  surgery: { reasons: ['Удаление зуба мудрости', 'Удаление зуба', 'Резекция корня'], price: [20000, 80000] },
  ortho: { reasons: ['Консультация ортодонта', 'Коррекция брекетов', 'Подбор элайнеров'], price: [10000, 35000] },
  implant: { reasons: ['Консультация по имплантации', 'Установка импланта', 'Синус-лифтинг'], price: [150000, 350000] },
  hygiene: { reasons: ['Профессиональная чистка', 'Air Flow', 'Отбеливание зубов'], price: [12000, 60000] },
  prosthetics: { reasons: ['Установка коронки', 'Виниры', 'Снятие слепков'], price: [40000, 200000] },
};

const CLINICS = [
  {
    key: 'smile',
    name: 'Smile Dental Center',
    slug: 'smile-dental-center',
    email: 'info@smiledental.am',
    phone: '+374 10 55 12 34',
    city: 'Ереван',
    address: 'ул. Абовяна 24, Ереван 0001',
    about:
      'Smile Dental Center — современная стоматологическая клиника в центре Еревана. Цифровая диагностика, ' +
      'безболезненное лечение и команда опытных врачей с международными сертификатами.',
    owner: { name: 'Арам Петросян', email: 'clinic@smiledental.am', phone: '+374 91 11 22 33' },
    categories: ['therapy', 'surgery', 'ortho', 'implant', 'hygiene', 'prosthetics'],
    doctors: [
      { name: 'Анна Саргсян', email: 'anna.sargsyan@smiledental.am', specialization: 'Стоматолог-терапевт', experience: 9, categories: ['therapy', 'hygiene'], gender: 'female' },
      { name: 'Давид Акопян', email: 'david.hakobyan@smiledental.am', specialization: 'Стоматолог-хирург, имплантолог', experience: 14, categories: ['surgery', 'implant'], gender: 'male' },
      { name: 'Мариам Григорян', email: 'mariam.grigoryan@smiledental.am', specialization: 'Ортодонт', experience: 7, categories: ['ortho'], gender: 'female' },
      { name: 'Карен Мкртчян', email: 'karen.mkrtchyan@smiledental.am', specialization: 'Стоматолог-ортопед', experience: 11, categories: ['prosthetics', 'therapy'], gender: 'male' },
    ],
  },
  {
    key: 'dentex',
    name: 'Dentex Clinic',
    slug: 'dentex-clinic',
    email: 'hello@dentex.am',
    phone: '+374 312 5 44 55',
    city: 'Гюмри',
    address: 'пр. Тиграна Меца 8, Гюмри 3101',
    about:
      'Dentex Clinic — семейная стоматология в Гюмри. Лечим взрослых и детей, работаем по субботам, ' +
      'предоставляем рассрочку на имплантацию и протезирование.',
    owner: { name: 'Лилит Варданян', email: 'clinic@dentex.am', phone: '+374 93 44 55 66' },
    categories: ['therapy', 'surgery', 'hygiene', 'prosthetics'],
    doctors: [
      { name: 'Гор Аветисян', email: 'gor.avetisyan@dentex.am', specialization: 'Стоматолог общей практики', experience: 6, categories: ['therapy', 'hygiene'], gender: 'male' },
      { name: 'Нарине Казарян', email: 'narine.ghazaryan@dentex.am', specialization: 'Стоматолог-хирург', experience: 12, categories: ['surgery'], gender: 'female' },
      // On vacation — status SUSPENDED (doctors can still log in)
      { name: 'Тигран Оганян', email: 'tigran.ohanyan@dentex.am', specialization: 'Стоматолог-ортопед', experience: 18, categories: ['prosthetics'], gender: 'male', status: 'SUSPENDED' },
    ],
  },
  {
    key: 'white',
    name: 'White Tooth',
    slug: 'white-tooth',
    email: 'contact@whitetooth.am',
    phone: '+374 322 4 10 20',
    city: 'Ванадзор',
    address: 'ул. Тиграна Меца 45, Ванадзор 2001',
    about: 'White Tooth — эстетическая стоматология и отбеливание. Индивидуальный подход и прозрачные цены.',
    owner: { name: 'Сурен Хачатрян', email: 'clinic@whitetooth.am', phone: '+374 94 77 88 99' },
    categories: ['therapy', 'ortho', 'hygiene'],
    doctors: [
      { name: 'Ани Мартиросян', email: 'ani.martirosyan@whitetooth.am', specialization: 'Стоматолог-эстетист', experience: 8, categories: ['hygiene', 'therapy'], gender: 'female' },
      { name: 'Ваган Арутюнян', email: 'vahan.harutyunyan@whitetooth.am', specialization: 'Ортодонт', experience: 10, categories: ['ortho'], gender: 'male' },
    ],
  },
];

/** Patient accounts that can log in. `clinics` = clinics where they have a patient card. */
const PATIENT_ACCOUNTS = [
  { name: 'Ашот Симонян', email: 'patient@hippocrates.am', phone: '+374 77 10 20 30', gender: 'male', dateOfBirth: '1988-04-12', clinics: ['smile', 'dentex'] },
  { name: 'Елена Минасян', email: 'elena@hippocrates.am', phone: '+374 77 40 50 60', gender: 'female', dateOfBirth: '1995-09-03', clinics: ['smile'] },
  { name: 'Арташес Нерсисян', email: 'artashes@hippocrates.am', phone: '+374 98 12 34 56', gender: 'male', dateOfBirth: '1979-01-25', clinics: ['white'] },
];

/** Walk-in / guest patients (patient cards without a login) */
const GUEST_PATIENTS = [
  ['Гаяне Абрамян', 'female'], ['Армен Тадевосян', 'male'], ['Сона Бабаян', 'female'], ['Левон Давтян', 'male'],
  ['Кристина Есаян', 'female'], ['Микаел Галстян', 'male'], ['Ануш Карапетян', 'female'], ['Рубен Манукян', 'male'],
  ['Астхик Погосян', 'female'], ['Самвел Ованнисян', 'male'], ['Нарек Асатрян', 'male'], ['Мари Шахназарян', 'female'],
  ['Эрик Арзуманян', 'male'], ['Лусине Геворгян', 'female'], ['Грант Мелконян', 'male'], ['Виктория Алексанян', 'female'],
];

const DAILY_TIPS = [
  { title: 'Чистите зубы дважды в день', content: 'Чистите зубы утром и вечером не менее 2 минут, уделяя внимание каждой поверхности зуба.' },
  { title: 'Используйте зубную нить', content: 'Зубная нить удаляет налёт между зубами, куда не достаёт щётка. Используйте её ежедневно перед сном.' },
  { title: 'Меняйте щётку', content: 'Меняйте зубную щётку каждые 3 месяца или раньше, если щетинки распушились.' },
  { title: 'Меньше сахара', content: 'Сахар — главная пища для бактерий, вызывающих кариес. Ограничьте сладкие напитки и перекусы.' },
  { title: 'Пейте воду', content: 'Вода смывает остатки пищи и поддерживает нормальный уровень слюны, защищающей эмаль.' },
  { title: 'Профилактический осмотр', content: 'Посещайте стоматолога каждые 6 месяцев — так проблемы выявляются на ранней стадии.' },
  { title: 'Не забывайте о языке', content: 'На языке скапливаются бактерии. Очищайте его щёткой или специальным скребком.' },
  { title: 'Профессиональная гигиена', content: 'Профессиональная чистка раз в полгода удаляет зубной камень, который нельзя убрать дома.' },
  { title: 'Фтор укрепляет эмаль', content: 'Выбирайте пасту с фтором — он укрепляет эмаль и снижает риск кариеса.' },
  { title: 'Не грызите твёрдое', content: 'Не грызите лёд, ручки и орехи в скорлупе — это может привести к сколам эмали.' },
  { title: 'Кровоточивость дёсен', content: 'Если дёсны кровоточат при чистке, это повод обратиться к стоматологу — возможно, это гингивит.' },
  { title: 'Ополаскиватель', content: 'Ополаскиватель без спирта освежает дыхание и дополнительно защищает от бактерий.' },
  { title: 'Защита при спорте', content: 'При контактных видах спорта используйте капу — она защитит зубы от травм.' },
  { title: 'Отказ от курения', content: 'Курение окрашивает зубы и повышает риск заболеваний дёсен и потери зубов.' },
];

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------
async function wipe() {
  // Order matters (FK constraints)
  await prisma.message.deleteMany();
  await prisma.conversation.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.appointment.deleteMany();
  await prisma.doctorTreatmentCategory.deleteMany();
  await prisma.treatmentCategory.deleteMany();
  await prisma.doctorSchedule.deleteMany();
  await prisma.certificate.deleteMany();
  await prisma.clinicSettings.deleteMany();
  await prisma.patient.deleteMany();
  await prisma.user.deleteMany();
  await prisma.clinic.deleteMany();
  await prisma.dailyAdvice.deleteMany();
}

async function main() {
  console.log('🌱 Seeding Hippocrates Dental database...');
  await wipe();

  const hashes = Object.fromEntries(
    await Promise.all(Object.entries(PASSWORDS).map(async ([role, pw]) => [role, await bcrypt.hash(pw, 12)]))
  );

  // --- Platform admin -------------------------------------------------------
  await prisma.user.create({
    data: {
      name: 'Platform Administrator',
      email: 'admin@hippocrates.am',
      passwordHash: hashes.ADMIN,
      role: 'ADMIN',
      status: 'ACTIVE',
      phone: '+374 10 00 00 01',
    },
  });

  // --- Partners -------------------------------------------------------------
  await prisma.user.create({
    data: {
      name: 'Гоар Сафарян',
      email: 'partner@pharmalife.am',
      passwordHash: hashes.PARTNER,
      role: 'PARTNER',
      status: 'ACTIVE',
      phone: '+374 10 60 70 80',
      organizationName: 'PharmaLife',
      organizationType: 'pharmacy',
      inn: '02612345',
      address: 'ул. Маштоца 12, Ереван',
    },
  });
  await prisma.user.create({
    data: {
      name: 'Артур Енгибарян',
      email: 'lab@dentalab.am',
      passwordHash: hashes.PARTNER,
      role: 'PARTNER',
      status: 'PENDING', // awaiting admin approval — cannot log in until approved
      phone: '+374 10 90 80 70',
      organizationName: 'DentaLab Armenia',
      organizationType: 'laboratory',
      inn: '02698765',
      address: 'ул. Комитаса 50, Ереван',
    },
  });

  // --- Clinics ----------------------------------------------------------------
  const stats = { clinics: 0, doctors: 0, patients: 0, appointments: 0, notifications: 0, messages: 0 };
  const clinicByKey = {};
  let guestIdx = 0;

  for (const c of CLINICS) {
    const clinic = await prisma.clinic.create({
      data: {
        name: c.name,
        slug: c.slug,
        email: c.email,
        phone: c.phone,
        city: c.city,
        address: c.address,
        about: c.about,
        workingHours: JSON.stringify(DEFAULT_WORKING_HOURS),
        settings: { create: { timezone: 'Asia/Yerevan', language: 'ru', currency: 'AMD', defaultAppointmentDuration: 30 } },
      },
    });
    clinicByKey[c.key] = clinic;
    stats.clinics++;

    const owner = await prisma.user.create({
      data: {
        clinicId: clinic.id,
        name: c.owner.name,
        email: c.owner.email,
        phone: c.owner.phone,
        passwordHash: hashes.CLINIC,
        role: 'CLINIC',
        status: 'ACTIVE',
      },
    });

    // Treatment categories
    const categories = {};
    for (const key of c.categories) {
      const def = TREATMENT_CATEGORIES.find(t => t.key === key);
      categories[key] = await prisma.treatmentCategory.create({
        data: { clinicId: clinic.id, name: def.name, defaultDuration: def.defaultDuration, color: def.color, description: def.description },
      });
    }

    // Doctors
    const doctors = [];
    for (const d of c.doctors) {
      const doctor = await prisma.user.create({
        data: {
          clinicId: clinic.id,
          name: d.name,
          email: d.email,
          passwordHash: hashes.DOCTOR,
          role: 'DOCTOR',
          status: d.status || 'ACTIVE',
          phone: `+374 9${randInt(1, 9)} ${randInt(10, 99)} ${randInt(10, 99)} ${randInt(10, 99)}`,
          gender: d.gender,
          specialization: d.specialization,
          experience: d.experience,
          licenseNumber: `AM-DNT-${randInt(10000, 99999)}`,
          bufferTime: 10,
          schedule: {
            create: [0, 1, 2, 3, 4, 5, 6].map(day => ({
              dayOfWeek: day,
              startTime: day === 6 ? '10:00' : '09:00',
              endTime: day === 6 ? '15:00' : '18:00',
              isWorking: day !== 0,
            })),
          },
          treatmentCategories: { create: d.categories.map(k => ({ treatmentCategoryId: categories[k].id })) },
        },
      });
      doctors.push({ ...doctor, categoryKeys: d.categories });
      stats.doctors++;
    }

    // Patient cards: registered accounts that belong to this clinic + guests
    const patients = [];
    for (const acc of PATIENT_ACCOUNTS.filter(a => a.clinics.includes(c.key))) {
      patients.push(
        await prisma.patient.create({
          data: {
            clinicId: clinic.id,
            name: acc.name,
            email: acc.email,
            phone: acc.phone,
            gender: acc.gender,
            dateOfBirth: new Date(acc.dateOfBirth),
            status: 'registered',
            notes: 'Аллергии нет. Предпочитает утреннее время.',
          },
        })
      );
    }
    const guestCount = c.key === 'white' ? 4 : 6;
    for (let i = 0; i < guestCount; i++) {
      const [name, gender] = GUEST_PATIENTS[guestIdx++ % GUEST_PATIENTS.length];
      patients.push(
        await prisma.patient.create({
          data: {
            clinicId: clinic.id,
            name,
            phone: `+374 ${pick(['77', '91', '93', '94', '98', '99'])} ${randInt(10, 99)} ${randInt(10, 99)} ${randInt(10, 99)}`,
            email: `guest${guestIdx}.${c.key}@example.com`,
            gender,
            dateOfBirth: new Date(randInt(1960, 2010), randInt(0, 11), randInt(1, 28)),
            status: 'guest',
          },
        })
      );
    }
    stats.patients += patients.length;

    // Appointments: 45 days in the past → 14 days ahead.
    // Each doctor gets non-overlapping slots per working day.
    for (const doctor of doctors) {
      for (let day = -45; day <= 14; day++) {
        const date = dayOffset(day);
        if (date.getDay() === 0) continue; // Sunday off
        if (rand() < 0.45) continue; // not every day is booked
        if (doctor.status === 'SUSPENDED' && day >= -3) continue; // on vacation now

        const slots = randInt(1, 3);
        let hour = randInt(9, 11);
        for (let s = 0; s < slots && hour < 17; s++) {
          const catKey = pick(doctor.categoryKeys);
          const svc = SERVICES[catKey];
          const duration = TREATMENT_CATEGORIES.find(t => t.key === catKey).defaultDuration;
          const minute = pick([0, 30]);
          const when = dayOffset(day, hour, minute);
          const patient = pick(patients);

          let status;
          if (day < 0) status = rand() < 0.85 ? 'completed' : 'cancelled';
          else if (day === 0) status = pick(['confirmed', 'confirmed', 'pending', 'completed']);
          else status = rand() < 0.6 ? 'confirmed' : 'pending';

          const amount =
            status === 'completed' ? Math.round(randInt(svc.price[0], svc.price[1]) / 1000) * 1000 : null;

          const appointment = await prisma.appointment.create({
            data: {
              clinicId: clinic.id,
              doctorId: doctor.id,
              patientId: patient.id,
              appointmentDate: when,
              duration,
              status,
              reason: pick(svc.reasons),
              notes: status === 'completed' ? 'Процедура прошла без осложнений.' : null,
              amount,
              registeredAt: new Date(when.getTime() - randInt(1, 10) * 86400000),
              cancellationReason: status === 'cancelled' ? pick(['Пациент заболел', 'Изменились планы', 'Перенос по просьбе пациента']) : null,
            },
          });
          stats.appointments++;

          // Notifications for upcoming bookings
          if (day >= 0 && status === 'pending') {
            await prisma.notification.create({
              data: {
                clinicId: clinic.id,
                userId: doctor.id,
                type: 'new_appointment',
                title: 'Новая запись на приём',
                message: `${patient.name} записан(а) на ${when.toLocaleDateString('ru-RU')} в ${when.toTimeString().slice(0, 5)} — ${appointment.reason}`,
                appointmentId: appointment.id,
              },
            });
            stats.notifications++;
          }
          if (day >= 0 && status === 'confirmed' && patient.status === 'registered') {
            await prisma.notification.create({
              data: {
                clinicId: clinic.id,
                patientId: patient.id,
                type: 'confirmation',
                title: 'Запись подтверждена',
                message: `Ваш приём у врача ${doctor.name} подтверждён на ${when.toLocaleDateString('ru-RU')} в ${when.toTimeString().slice(0, 5)}.`,
                appointmentId: appointment.id,
              },
            });
            stats.notifications++;
          }
          if (status === 'cancelled' && patient.status === 'registered') {
            await prisma.notification.create({
              data: {
                clinicId: clinic.id,
                patientId: patient.id,
                type: 'cancellation',
                title: 'Приём отменён',
                message: `Приём ${when.toLocaleDateString('ru-RU')} отменён. Причина: ${appointment.cancellationReason}`,
                appointmentId: appointment.id,
                isRead: true,
              },
            });
            stats.notifications++;
          }

          hour += Math.ceil((duration + 10) / 60) + randInt(0, 1);
        }
      }
    }

    // Clinic owner notification
    await prisma.notification.create({
      data: {
        clinicId: clinic.id,
        userId: owner.id,
        type: 'other',
        title: 'Добро пожаловать в Hippocrates',
        message: 'Заполните страницу клиники и добавьте сертификаты, чтобы пациенты чаще выбирали вас.',
      },
    });
    stats.notifications++;

    // Chat: registered patients ↔ clinic
    for (const patient of patients.filter(p => p.status === 'registered')) {
      const doctor = doctors[0];
      const thread = [
        { senderType: 'patient', senderId: patient.id, content: 'Здравствуйте! Можно ли перенести мой приём на вечер?' },
        { senderType: 'clinic', senderId: owner.id, content: 'Здравствуйте! Да, есть свободное время в 17:00. Подойдёт?' },
        { senderType: 'patient', senderId: patient.id, content: 'Да, отлично, спасибо!' },
        { senderType: 'doctor', senderId: doctor.id, content: 'Хорошо, жду вас. Не ешьте за 2 часа до приёма.' },
      ];
      const base = dayOffset(-1, 12).getTime();
      await prisma.conversation.create({
        data: {
          clinicId: clinic.id,
          patientId: patient.id,
          userId: doctor.id,
          type: 'patient_clinic',
          lastMessageAt: new Date(base + (thread.length - 1) * 600000),
          lastMessageText: thread[thread.length - 1].content,
          messages: {
            create: thread.map((m, i) => ({
              ...m,
              createdAt: new Date(base + i * 600000),
              isRead: i < thread.length - 1,
            })),
          },
        },
      });
      stats.messages += thread.length;
    }
  }

  // --- Patient login accounts ------------------------------------------------
  for (const acc of PATIENT_ACCOUNTS) {
    await prisma.user.create({
      data: {
        name: acc.name,
        email: acc.email,
        phone: acc.phone,
        gender: acc.gender,
        dateOfBirth: new Date(acc.dateOfBirth),
        passwordHash: hashes.PATIENT,
        role: 'PATIENT',
        status: 'ACTIVE',
      },
    });
  }

  // --- Daily advice (every day of the year, 3 languages via RU text) ---------
  const advice = [];
  for (let day = 1; day <= 365; day++) {
    const tip = DAILY_TIPS[(day - 1) % DAILY_TIPS.length];
    advice.push({ dayOfYear: day, language: 'ru', title: tip.title, content: tip.content });
  }
  await prisma.dailyAdvice.createMany({ data: advice });

  console.log('✅ Seed complete:', stats, `| daily advice: ${advice.length}`);
  console.log('');
  console.log('🔑 Test accounts (dev only):');
  console.table([
    { role: 'ADMIN', email: 'admin@hippocrates.am', password: PASSWORDS.ADMIN },
    ...CLINICS.map(c => ({ role: 'CLINIC', email: c.owner.email, password: PASSWORDS.CLINIC })),
    ...CLINICS.flatMap(c => c.doctors.map(d => ({ role: 'DOCTOR', email: d.email, password: PASSWORDS.DOCTOR }))),
    ...PATIENT_ACCOUNTS.map(p => ({ role: 'PATIENT', email: p.email, password: PASSWORDS.PATIENT })),
    { role: 'PARTNER', email: 'partner@pharmalife.am', password: PASSWORDS.PARTNER },
  ]);
}

main()
  .catch(e => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
