# Browser audio signal verification

Target: <https://bad-influence.spencer-8ec.workers.dev>
Target label: Cloudflare version ab332249-f413-43e9-b44d-16de69287778
Date: 2026-10-04T22:23:58.154Z
Repository HEAD: 95132c83cdf8b908cd1a6bebab8857369ed90e2e
Working-tree audio.js SHA-256: 52eb9eb2dea2817d6f4c63a691f3e1524f0bea5fb9ffe02983ddd96b6328d823
Served audio.js SHA-256: 52eb9eb2dea2817d6f4c63a691f3e1524f0bea5fb9ffe02983ddd96b6328d823
Tool: agent-browser named headless Chromium sessions. Signal samples come from browser Web Audio nodes; they do not measure speaker hardware or human perception.

## Result

- PASS served audio.js digest is available (52eb9eb2dea2817d6f4c63a691f3e1524f0bea5fb9ffe02983ddd96b6328d823)
- PASS offline browser rendered the module without an error
- PASS answer music steady output meets the signal floor and peak cap (RMS 0.0249, peak 0.0840)
- PASS predict music steady output meets the signal floor and peak cap (RMS 0.0249, peak 0.0840)
- PASS exposure music steady output meets the signal floor and peak cap (RMS 0.0168, peak 0.0461)
- PASS lock cue clears the rendered level floor and tail sample threshold (peak 0.2487, tail RMS 0.0231)
- PASS correct cue clears the rendered level floor and tail sample threshold (peak 0.2300, tail RMS 0.0402)
- PASS wrong cue clears the rendered level floor and tail sample threshold (peak 0.1077, tail RMS 0.0227)
- PASS final cue clears the rendered level floor and tail sample threshold (peak 0.2577, tail RMS 0.0850)
- PASS lock cue overlaps steady answer music above the floor and below clipping (RMS 0.0496, peak 0.2487)
- PASS finale cue stays below clipping (peak 0.2577)
- PASS music mute drives its gain to zero and silences its phase bed (RMS 0.000000)
- PASS effects remain audible while the music bus is muted (music gain 0, effects peak 0.2487)
- PASS effects mute suppresses cues with both buses at zero (RMS 0.000000)
- PASS pause transitions from measured playing music to silence (before RMS 0.0242, after 0.000000)
- PASS real AudioContext and analyser probes are available in this Chromium run
- PASS live app audio context exposes the separate music/effects buses (2)
- PASS live answer music mean clears the signal floor and peak cap (RMS 0.0177, peak 0.0984)
- PASS live lock effect peak clears the rendered signal floor (0.2497)
- PASS live prediction music mean clears the signal floor and peak cap (RMS 0.0176, peak 0.0983)
- PASS no browser-side audio or application errors were reported

## Measurements

```json
{
  "servedAudioSha256": "52eb9eb2dea2817d6f4c63a691f3e1524f0bea5fb9ffe02983ddd96b6328d823",
  "offline": {
    "music": {
      "answer": {
        "steady": {
          "startSeconds": 1,
          "endSeconds": 4.5,
          "rms": 0.024905432403989576,
          "peak": 0.0839867815375328,
          "frames": 168000
        },
        "start": {
          "startSeconds": 0,
          "endSeconds": 0.9,
          "rms": 0.02188532979817443,
          "peak": 0.08398570120334625,
          "frames": 43200
        },
        "tail": {
          "startSeconds": 4.5,
          "endSeconds": 5,
          "rms": 0.022281038824017524,
          "peak": 0.08398210257291794,
          "frames": 24000
        }
      },
      "predict": {
        "steady": {
          "startSeconds": 1,
          "endSeconds": 4.5,
          "rms": 0.024912696990822134,
          "peak": 0.08398693799972534,
          "frames": 168000
        },
        "start": {
          "startSeconds": 0,
          "endSeconds": 0.9,
          "rms": 0.021794151117553666,
          "peak": 0.08398374170064926,
          "frames": 43200
        },
        "tail": {
          "startSeconds": 4.5,
          "endSeconds": 5,
          "rms": 0.02223421210284687,
          "peak": 0.08398494869470596,
          "frames": 24000
        }
      },
      "exposure": {
        "steady": {
          "startSeconds": 1,
          "endSeconds": 4.5,
          "rms": 0.016822520607940563,
          "peak": 0.04610086604952812,
          "frames": 168000
        },
        "start": {
          "startSeconds": 0,
          "endSeconds": 0.9,
          "rms": 0.015529005193583875,
          "peak": 0.046094585210084915,
          "frames": 43200
        },
        "tail": {
          "startSeconds": 4.5,
          "endSeconds": 5,
          "rms": 0.014048333412377009,
          "peak": 0.04609759524464607,
          "frames": 24000
        }
      }
    },
    "cues": {
      "lock": {
        "body": {
          "startSeconds": 0.015,
          "endSeconds": 0.8,
          "rms": 0.040612238499145775,
          "peak": 0.2486516833305359,
          "frames": 37680
        },
        "attack": {
          "startSeconds": 0.015,
          "endSeconds": 0.12,
          "rms": 0.09822120306569791,
          "peak": 0.2486516833305359,
          "frames": 5040
        },
        "tail": {
          "startSeconds": 0.12,
          "endSeconds": 0.65,
          "rms": 0.023057161420345244,
          "peak": 0.17120471596717834,
          "frames": 25440
        }
      },
      "correct": {
        "body": {
          "startSeconds": 0.015,
          "endSeconds": 0.8,
          "rms": 0.046419523068837856,
          "peak": 0.2300383597612381,
          "frames": 37680
        },
        "attack": {
          "startSeconds": 0.015,
          "endSeconds": 0.12,
          "rms": 0.08928491450153106,
          "peak": 0.2300383597612381,
          "frames": 5040
        },
        "tail": {
          "startSeconds": 0.12,
          "endSeconds": 0.65,
          "rms": 0.04015201163172461,
          "peak": 0.22928515076637268,
          "frames": 25440
        }
      },
      "wrong": {
        "body": {
          "startSeconds": 0.015,
          "endSeconds": 0.8,
          "rms": 0.02804865300039659,
          "peak": 0.10766837000846863,
          "frames": 37680
        },
        "attack": {
          "startSeconds": 0.015,
          "endSeconds": 0.12,
          "rms": 0.057346389478440035,
          "peak": 0.10762356221675873,
          "frames": 5040
        },
        "tail": {
          "startSeconds": 0.12,
          "endSeconds": 0.65,
          "rms": 0.02266560704038761,
          "peak": 0.10766837000846863,
          "frames": 25440
        }
      },
      "final": {
        "body": {
          "startSeconds": 0.015,
          "endSeconds": 0.8,
          "rms": 0.07276756687376706,
          "peak": 0.25766995549201965,
          "frames": 37680
        },
        "attack": {
          "startSeconds": 0.015,
          "endSeconds": 0.12,
          "rms": 0.05599788111584764,
          "peak": 0.10655544698238373,
          "frames": 5040
        },
        "tail": {
          "startSeconds": 0.12,
          "endSeconds": 0.65,
          "rms": 0.08497917293055228,
          "peak": 0.25766995549201965,
          "frames": 25440
        }
      }
    },
    "mutedMusic": {
      "state": {
        "music": false,
        "effects": true,
        "unlocked": true,
        "available": true
      },
      "musicBusGain": 0,
      "output": {
        "quiet": {
          "startSeconds": 1,
          "endSeconds": 4.5,
          "rms": 0,
          "peak": 0,
          "frames": 168000
        }
      }
    },
    "effectsWithMusicMuted": {
      "state": {
        "music": false,
        "effects": true,
        "unlocked": true,
        "available": true
      },
      "musicBusGain": 0,
      "output": {
        "effects": {
          "startSeconds": 0.015,
          "endSeconds": 0.8,
          "rms": 0.040612238499145775,
          "peak": 0.2486516833305359,
          "frames": 37680
        }
      }
    },
    "overlapLock": {
      "combined": {
        "startSeconds": 1.25,
        "endSeconds": 1.95,
        "rms": 0.04956741629447823,
        "peak": 0.2486964613199234,
        "frames": 33600
      },
      "lockAttack": {
        "startSeconds": 1.32,
        "endSeconds": 1.42,
        "rms": 0.09020655365877472,
        "peak": 0.2486964613199234,
        "frames": 4800
      }
    },
    "mutedEffects": {
      "state": {
        "music": false,
        "effects": false,
        "unlocked": true,
        "available": true
      },
      "musicBusGain": 0,
      "effectsBusGain": 0,
      "output": {
        "quiet": {
          "startSeconds": 0.015,
          "endSeconds": 0.8,
          "rms": 0,
          "peak": 0,
          "frames": 37680
        }
      }
    },
    "pausedMusic": {
      "state": {
        "music": true,
        "effects": true,
        "unlocked": true,
        "available": true
      },
      "musicBusGain": 0.41999998688697815,
      "beforePause": {
        "startSeconds": 0.5,
        "endSeconds": 2.2,
        "rms": 0.0242426327068671,
        "peak": 0.08398570120334625,
        "frames": 81600
      },
      "afterPause": {
        "startSeconds": 3.1,
        "endSeconds": 4.8,
        "rms": 0,
        "peak": 0,
        "frames": 81600
      }
    }
  },
  "realtime": {
    "answer": {
      "sampledWindows": 223,
      "meanRms": 0.017655374132973193,
      "maxPeak": 0.0983925461769104
    },
    "lock": {
      "sampledWindows": 108,
      "meanRms": 0.007387932569058155,
      "maxPeak": 0.2496800273656845
    },
    "predict": {
      "sampledWindows": 223,
      "meanRms": 0.017606619387673866,
      "maxPeak": 0.09834451973438263
    }
  }
}
```

## Method and limits

- `OfflineAudioContext` renders the same-origin served `audio.js` oscillator/gain graph at 48 kHz. A controlled clock advances the existing interval scheduler; phase beds render for five seconds. Cue cases start in lobby with no music voices, while a separate lock-overlap case starts the cue at 1.32 seconds on an already playing answer bed. Pause uses an actual offline render suspension at 2.4 seconds, then resumes after the app receives the paused view.
- A separately instrumented live demo captures the real `AudioContext` music/effects buses through `AnalyserNode` during answer and prediction after the Try solo demo click invokes the app’s audio unlock path, and captures a lock cue. The analyser tap replaces the same bus-to-destination connection, so it does not add a parallel gain path.
- Offline RMS is computed over contiguous rendered samples. Realtime RMS is the arithmetic mean of overlapping 2048-sample analyser windows collected on animation frames. Thresholds: steady music RMS 0.015–0.10, peak below 0.65; isolated cue peak above 0.08 with signal in its tail window; mute and pause residual RMS below 0.001.
- Browser: agent-browser Chromium. This does not exercise Microsoft Edge itself, device speaker/headphone volume, OS mixer settings, or human listening. No claim of subjective loudness or musical quality is made.
- The solo demo is local simulation. No room credentials or private game state are recorded.
