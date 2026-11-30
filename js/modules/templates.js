/* Starter templates for SP Lab Report.
   Theory and formulas are standard physics. Observation tables contain
   SAMPLE data only and are labelled as such in the app — replace them
   with your own measured values before submitting a real report. */
(function () {
  'use strict';

  function blankReport(name) {
    return {
      id: 'r' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      name: name,
      created: new Date().toISOString(),
      updated: new Date().toISOString(),
      meta: { experiment: '', subject: 'Physics', date: '', student: '', teacher: '' },
      aim: '', theory: '', apparatus: '', procedure: '',
      obs: { cols: ['Sl. No.', 'Reading 1', 'Reading 2', 'Reading 3'], rows: [['1', '', '', '']], sample: false },
      calc: { formula: 'mean', meanValues: '', inputs: {}, result: '' },
      results: '', conclusion: '', references: ''
    };
  }

  var TEMPLATES = {
    pendulum: {
      label: 'Simple Pendulum — Period vs Length (Physics)',
      build: function () {
        var r = blankReport('Simple Pendulum — Period vs Length');
        r.meta.experiment = 'To determine the acceleration due to gravity (g) using a simple pendulum';
        r.meta.subject = 'Physics';
        r.aim = 'To study how the time period of a simple pendulum changes with its length, and to calculate the acceleration due to gravity from the measurements.';
        r.theory = 'For small oscillations, the time period of a simple pendulum is T = 2π√(L/g), where L is the length of the pendulum and g is the acceleration due to gravity. Rearranging gives g = 4π²L / T². A graph of T² against L is a straight line through the origin, and its slope is 4π²/g.';
        r.apparatus = 'Retort stand and clamp\nPendulum bob (metal, about 50 g)\nThread (about 1.5 m)\nMetre rule\nStopwatch\nVernier calipers (to measure the bob diameter)';
        r.procedure = 'Measure the diameter of the bob and find its radius.\nSet the length L from the point of suspension to the centre of the bob.\nDisplace the bob by a small angle (less than 10°) and release it.\nMeasure the time for 20 complete oscillations and divide by 20 to get T.\nRepeat for at least five different lengths.\nPlot T² against L and calculate g from the slope.';
        r.obs = {
          cols: ['Length L (m)', 'Time for 20 oscillations (s)', 'Period T (s)', 'T² (s²)'],
          rows: [
            ['0.40', '25.4', '1.27', '1.61'],
            ['0.60', '31.0', '1.55', '2.40'],
            ['0.80', '35.9', '1.80', '3.22'],
            ['1.00', '40.1', '2.01', '4.02']
          ],
          sample: true
        };
        r.calc = { formula: 'pendulum', meanValues: '1.27, 1.55, 1.80, 2.01', inputs: { L: '1.00', T: '2.01' }, result: '' };
        r.results = 'The graph of T² against L is a straight line through the origin, as expected from theory. The slope gives g ≈ 9.8 m/s², close to the standard value of 9.81 m/s².';
        r.conclusion = 'The time period increases with the square root of the length, confirming T = 2π√(L/g). The measured value of g agrees with the accepted value within experimental error.';
        r.references = 'Standard high-school physics textbook, chapter on simple harmonic motion.\nLaboratory manual for the simple pendulum experiment.';
        return r;
      }
    },
    ohm: {
      label: "Ohm's Law — Voltage vs Current (Physics)",
      build: function () {
        var r = blankReport("Ohm's Law — Voltage vs Current");
        r.meta.experiment = "To verify Ohm's law and determine the resistance of a given resistor";
        r.meta.subject = 'Physics';
        r.aim = "To measure the current through a resistor for different applied voltages and check whether V is proportional to I, then find the resistance R = V/I.";
        r.theory = "Ohm's law states that the current I through a conductor is directly proportional to the potential difference V across it, provided the temperature stays constant: V = IR, where R is the resistance. A graph of V against I is a straight line through the origin, and its slope is R.";
        r.apparatus = 'Battery / DC power supply (0–6 V)\nResistor (about 10 Ω)\nAmmeter (0–1 A)\nVoltmeter (0–5 V)\nRheostat\nSwitch\nConnecting wires';
        r.procedure = 'Connect the circuit with the ammeter in series and the voltmeter across the resistor.\nClose the switch and adjust the rheostat to set a small current.\nRecord the voltmeter and ammeter readings.\nRepeat for at least five different settings.\nPlot V against I and find the resistance from the slope.';
        r.obs = {
          cols: ['Sl. No.', 'Voltage V (V)', 'Current I (A)', 'R = V/I (Ω)'],
          rows: [
            ['1', '0.50', '0.05', '10.0'],
            ['2', '1.00', '0.10', '10.0'],
            ['3', '1.50', '0.15', '10.0'],
            ['4', '2.00', '0.20', '10.0']
          ],
          sample: true
        };
        r.calc = { formula: 'ohm', meanValues: '10.0, 10.0, 10.0, 10.0', inputs: { V: '2.00', I: '0.20' }, result: '' };
        r.results = 'The V–I graph is a straight line through the origin, confirming that V is proportional to I. The resistance found from the slope is about 10 Ω.';
        r.conclusion = "Ohm's law is verified for the resistor used: the ratio V/I stays constant within the accuracy of the meters, and the resistance is about 10 Ω.";
        r.references = 'Standard high-school physics textbook, chapter on current electricity.\nLaboratory manual for the Ohm’s law experiment.';
        return r;
      }
    }
  };

  window.SP_LAB_TEMPLATES = { blank: blankReport, list: TEMPLATES };
})();
