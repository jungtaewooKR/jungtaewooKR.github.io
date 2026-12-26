---
layout: post
title: "Simulating spin chains on IBM quantum hardware"
category: projects
topic: Quantum Information Competition
description: "How I mapped spin-chain circuits onto IBM’s heavy-hex architecture and analyzed the resulting dynamics."
---

**Quantum Information Competition · June – July 2026**

I implemented first- and second-order Trotter decompositions in Python using Qiskit to simulate the evolution of a spin chain.

To run the simulations on IBM quantum hardware, I mapped circuits with *N* = 8 + 4*n* qubits onto the processor’s heavy-hex connectivity. I then analyzed the measured observables and their frequency spectra.
