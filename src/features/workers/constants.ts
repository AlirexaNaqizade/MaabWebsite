export const workerGroupLabels = {
  direct: 'کارکنان مستقیم',
  contractor: 'پیمانکار',
}

export type WorkerGroup = keyof typeof workerGroupLabels

type Worker = {
  name: string
  shift: { arrival: string; departure: string; total: string } | null
}

export const workersByGroup: Record<WorkerGroup, Worker[]> = {
  direct: [
    { name: 'علی محمدی', shift: { arrival: '07:30', departure: '16:30', total: '9:00' } },
    { name: 'مهدی رضایی', shift: { arrival: '07:45', departure: '16:15', total: '8:30' } },
    { name: 'رضا کریمی', shift: null },
    { name: 'حسین احمدی', shift: { arrival: '07:20', departure: '15:50', total: '8:30' } },
    { name: 'سعید مرادی', shift: { arrival: '07:35', departure: '16:05', total: '8:30' } },
    { name: 'امیر حسینی', shift: null },
    { name: 'محسن محمودی', shift: { arrival: '08:00', departure: '16:30', total: '8:30' } },
  ],
  contractor: [
    { name: 'محمد رحیمی', shift: { arrival: '08:00', departure: '16:00', total: '8:00' } },
    { name: 'میلاد صادقی', shift: { arrival: '07:30', departure: '16:00', total: '8:30' } },
    { name: 'حمید اکبری', shift: null },
  ],
}
