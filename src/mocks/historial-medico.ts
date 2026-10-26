export const mockHistorialMedico = [
  {
    id: '1',
    pacienteId: '1',
    tipo: 'Consulta',
    descripcion: 'Revisión general anual. Paciente presenta buen estado de salud general. Tensión arterial: 120/80 mmHg. Peso: 72kg. Se recomienda mantener hábitos saludables y realizar ejercicio regular.',
    fecha: '2024-01-15',
    doctor: 'Dr. Carlos Martínez'
  },
  {
    id: '2',
    pacienteId: '1',
    tipo: 'Diagnóstico',
    descripcion: 'Diagnóstico de hipertensión arterial leve. Se prescribe tratamiento con enalapril 10mg una vez al día. Control en 30 días para evaluar respuesta al tratamiento.',
    fecha: '2024-02-20',
    doctor: 'Dr. Carlos Martínez'
  },
  {
    id: '3',
    pacienteId: '1',
    tipo: 'Tratamiento',
    descripcion: 'Inicio de tratamiento farmacológico para hipertensión. Enalapril 10mg/día. Se indica dieta baja en sodio y ejercicio moderado 30 minutos diarios. Próximo control en 1 mes.',
    fecha: '2024-02-21',
    doctor: 'Dr. Carlos Martínez'
  },
  {
    id: '4',
    pacienteId: '1',
    tipo: 'Análisis',
    descripcion: 'Resultados de análisis de sangre: Glucosa 95 mg/dL, Colesterol total 210 mg/dL, HDL 45 mg/dL, LDL 140 mg/dL, Triglicéridos 125 mg/dL. Se recomienda control de colesterol.',
    fecha: '2024-03-10',
    doctor: 'Dra. Ana López'
  },
  {
    id: '5',
    pacienteId: '2',
    tipo: 'Consulta',
    descripcion: 'Primera consulta. Paciente refiere dolor lumbar crónico de 6 meses de evolución. Se solicita radiografía de columna lumbar y se prescribe tratamiento analgésico.',
    fecha: '2024-01-08',
    doctor: 'Dr. Miguel Fernández'
  },
  {
    id: '6',
    pacienteId: '2',
    tipo: 'Diagnóstico',
    descripcion: 'Diagnóstico de lumbalgia mecánica. Radiografía muestra leve discopatía L4-L5. Se recomienda fisioterapia y ejercicios de fortalecimiento de core.',
    fecha: '2024-01-22',
    doctor: 'Dr. Miguel Fernández'
  },
  {
    id: '7',
    pacienteId: '2',
    tipo: 'Tratamiento',
    descripcion: 'Inicio de sesiones de fisioterapia. Plan de 12 sesiones, 3 veces por semana. Ejercicios de estiramiento y fortalecimiento muscular. Ibuprofeno 400mg si dolor.',
    fecha: '2024-01-25',
    doctor: 'Fisioterapeuta Laura Ruiz'
  },
  {
    id: '8',
    pacienteId: '3',
    tipo: 'Consulta',
    descripcion: 'Control de embarazo semana 20. Ecografía morfológica normal. Feto con desarrollo adecuado para edad gestacional. Movimientos fetales presentes. Próximo control en 4 semanas.',
    fecha: '2024-02-05',
    doctor: 'Dra. Isabel García'
  },
  {
    id: '9',
    pacienteId: '3',
    tipo: 'Análisis',
    descripcion: 'Resultados de analítica del segundo trimestre: Hemoglobina 11.5 g/dL, Glucosa 88 mg/dL, Test de O\'Sullivan negativo. Valores dentro de la normalidad.',
    fecha: '2024-02-12',
    doctor: 'Dra. Isabel García'
  },
  {
    id: '10',
    pacienteId: '4',
    tipo: 'Consulta',
    descripcion: 'Consulta por cuadro gripal. Fiebre de 38.5°C, tos seca, congestión nasal. Se prescribe paracetamol 1g cada 8 horas y reposo. Control si no mejora en 48-72 horas.',
    fecha: '2024-03-01',
    doctor: 'Dr. Carlos Martínez'
  },
  {
    id: '11',
    pacienteId: '4',
    tipo: 'Tratamiento',
    descripcion: 'Tratamiento sintomático para proceso viral respiratorio. Paracetamol 1g/8h, abundantes líquidos, reposo relativo. Evolución favorable esperada en 5-7 días.',
    fecha: '2024-03-01',
    doctor: 'Dr. Carlos Martínez'
  },
  {
    id: '12',
    pacienteId: '5',
    tipo: 'Consulta',
    descripcion: 'Revisión dermatológica anual. Exploración de nevus. Se identifica lesión pigmentada en espalda con características atípicas. Se solicita dermatoscopia.',
    fecha: '2024-01-18',
    doctor: 'Dra. Carmen Sánchez'
  },
  {
    id: '13',
    pacienteId: '5',
    tipo: 'Diagnóstico',
    descripcion: 'Dermatoscopia revela nevus displásico. Se recomienda exéresis quirúrgica y estudio anatomopatológico. Programar intervención en las próximas 2 semanas.',
    fecha: '2024-01-25',
    doctor: 'Dra. Carmen Sánchez'
  },
  {
    id: '14',
    pacienteId: '5',
    tipo: 'Procedimiento',
    descripcion: 'Exéresis de nevus displásico en región dorsal. Procedimiento realizado bajo anestesia local sin complicaciones. Muestra enviada a anatomía patológica. Cura en 7 días.',
    fecha: '2024-02-08',
    doctor: 'Dra. Carmen Sánchez'
  },
  {
    id: '15',
    pacienteId: '6',
    tipo: 'Consulta',
    descripcion: 'Control de diabetes mellitus tipo 2. HbA1c 7.2%. Buen control glucémico. Se mantiene tratamiento actual con metformina 850mg cada 12 horas. Próximo control en 3 meses.',
    fecha: '2024-02-14',
    doctor: 'Dr. Carlos Martínez'
  },
  {
    id: '16',
    pacienteId: '6',
    tipo: 'Análisis',
    descripcion: 'Perfil lipídico: Colesterol total 195 mg/dL, HDL 52 mg/dL, LDL 118 mg/dL, Triglicéridos 125 mg/dL. Función renal normal. Microalbuminuria negativa.',
    fecha: '2024-02-10',
    doctor: 'Dra. Ana López'
  },
  {
    id: '17',
    pacienteId: '7',
    tipo: 'Consulta',
    descripcion: 'Consulta por ansiedad y trastorno del sueño. Paciente refiere dificultad para conciliar el sueño y despertares nocturnos frecuentes. Se inicia terapia cognitivo-conductual.',
    fecha: '2024-01-30',
    doctor: 'Psicóloga María Torres'
  },
  {
    id: '18',
    pacienteId: '7',
    tipo: 'Tratamiento',
    descripcion: 'Plan de tratamiento psicológico: 8 sesiones de terapia cognitivo-conductual, técnicas de relajación, higiene del sueño. Se prescribe melatonina 3mg antes de dormir.',
    fecha: '2024-01-30',
    doctor: 'Psicóloga María Torres'
  },
  {
    id: '19',
    pacienteId: '8',
    tipo: 'Consulta',
    descripcion: 'Revisión pediátrica de los 6 meses. Peso 7.8kg, talla 67cm. Desarrollo psicomotor adecuado. Vacunación al día. Inicio de alimentación complementaria según protocolo.',
    fecha: '2024-03-05',
    doctor: 'Dra. Patricia Moreno'
  },
  {
    id: '20',
    pacienteId: '8',
    tipo: 'Vacunación',
    descripcion: 'Administración de vacunas correspondientes a los 6 meses: Hexavalente (3ª dosis), Meningococo B (3ª dosis). Tolerancia adecuada. Próxima vacunación a los 12 meses.',
    fecha: '2024-03-05',
    doctor: 'Enfermera Rosa Jiménez'
  }
];
