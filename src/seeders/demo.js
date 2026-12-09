const config = require('../config')
const { prepareDatabase, sequelize, Service, ServicePoint, User } = require('../models')

// Data contoh untuk mencoba Kyu: klinik kecil dengan 2 layanan dan 2 loket.
async function seed() {
  await prepareDatabase()
  await User.ensureAdmin(config.admin)

  if ((await Service.count()) > 0) {
    console.log('Data sudah ada, seeder dilewati.')
    return
  }

  await sequelize.transaction(async (transaction) => {
    const registration = await Service.create({ prefix: 'A', name: 'Pendaftaran' }, { transaction })
    const payment = await Service.create({ prefix: 'B', name: 'Pembayaran' }, { transaction })
    await Service.create(
      {
        prefix: 'R',
        name: 'Reservasi meja',
        formFields: [{ key: 'pax', label: 'Jumlah orang', type: 'number', required: true }],
      },
      { transaction },
    )

    const counterOne = await ServicePoint.create({ name: 'Loket 1', type: 'counter' }, { transaction })
    const counterTwo = await ServicePoint.create({ name: 'Loket 2', type: 'counter' }, { transaction })
    await counterOne.setServices([registration], { transaction })
    await counterTwo.setServices([registration, payment], { transaction })

    const operator = User.build({ name: 'Petugas Demo', username: 'petugas', role: 'operator' })
    await operator.setPassword('petugas123')
    await operator.save({ transaction })
  })

  console.log('Data demo dibuat. Login petugas: petugas / petugas123')
}

seed()
  .catch((error) => {
    console.error('Seeder gagal:', error)
    process.exitCode = 1
  })
  .finally(() => sequelize.close())
