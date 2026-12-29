import { LevelDefinition } from '../types';

export const GENERATED_LEVELS: LevelDefinition[] = [
  {
    "id": 1,
    "name": "Morning Rush",
    "difficulty": "Easy",
    "cols": 6,
    "rows": 6,
    "exits": [
      {
        "dir": "right",
        "index": 2
      },
      {
        "dir": "right",
        "index": 4
      },
      {
        "dir": "down",
        "index": 2
      }
    ],
    "par": 5,
    "vehicles": [
      {
        "id": "hero",
        "x": 0,
        "y": 2,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#e04632",
        "accentColor": "#f8f5ec",
        "style": "hero",
        "isTarget": true
      },
      {
        "id": "v1",
        "x": 2,
        "y": 1,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#4f7390",
        "style": "sedan"
      },
      {
        "id": "v2",
        "x": 1,
        "y": 3,
        "length": 3,
        "orientation": "h",
        "dir": "right",
        "color": "#cf9a36",
        "style": "bus"
      },
      {
        "id": "v3",
        "x": 4,
        "y": 2,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#4c8076",
        "style": "suv"
      },
      {
        "id": "v4",
        "x": 3,
        "y": 4,
        "length": 3,
        "orientation": "h",
        "dir": "right",
        "color": "#e5b132",
        "style": "bus"
      },
      {
        "id": "v5",
        "x": 0,
        "y": 0,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#6e7c6d",
        "style": "van"
      },
      {
        "id": "v6",
        "x": 1,
        "y": 0,
        "length": 3,
        "orientation": "h",
        "dir": "left",
        "color": "#dedad0",
        "style": "bus"
      },
      {
        "id": "v7",
        "x": 5,
        "y": 0,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#555e68",
        "style": "coupe"
      },
      {
        "id": "v8",
        "x": 0,
        "y": 4,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#bf6c5a",
        "style": "sedan"
      },
      {
        "id": "v9",
        "x": 1,
        "y": 5,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#6c5a74",
        "style": "coupe"
      }
    ]
  },
  {
    "id": 2,
    "name": "North Gate",
    "difficulty": "Easy",
    "cols": 6,
    "rows": 6,
    "exits": [
      {
        "dir": "up",
        "index": 2
      },
      {
        "dir": "left",
        "index": 1
      },
      {
        "dir": "right",
        "index": 3
      },
      {
        "dir": "down",
        "index": 4
      }
    ],
    "par": 6,
    "vehicles": [
      {
        "id": "hero",
        "x": 2,
        "y": 4,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#e04632",
        "accentColor": "#f8f5ec",
        "style": "hero",
        "isTarget": true
      },
      {
        "id": "v1",
        "x": 1,
        "y": 3,
        "length": 3,
        "orientation": "h",
        "dir": "right",
        "color": "#3f5975",
        "style": "bus"
      },
      {
        "id": "v2",
        "x": 4,
        "y": 2,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#e5b132",
        "style": "taxi"
      },
      {
        "id": "v3",
        "x": 1,
        "y": 1,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#4c8076",
        "style": "sedan"
      },
      {
        "id": "v4",
        "x": 0,
        "y": 0,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#dedad0",
        "style": "van"
      },
      {
        "id": "v5",
        "x": 3,
        "y": 0,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#bf6c5a",
        "style": "suv"
      },
      {
        "id": "v6",
        "x": 0,
        "y": 4,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#555e68",
        "style": "coupe"
      },
      {
        "id": "v7",
        "x": 3,
        "y": 4,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#6e7c6d",
        "style": "sedan"
      },
      {
        "id": "v8",
        "x": 4,
        "y": 4,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#cf9a36",
        "style": "van"
      },
      {
        "id": "v9",
        "x": 5,
        "y": 0,
        "length": 3,
        "orientation": "v",
        "dir": "down",
        "color": "#6c5a74",
        "style": "bus"
      }
    ]
  },
  {
    "id": 3,
    "name": "Foundry Turn",
    "difficulty": "Easy",
    "cols": 6,
    "rows": 7,
    "exits": [
      {
        "dir": "right",
        "index": 2
      },
      {
        "dir": "up",
        "index": 3
      },
      {
        "dir": "up",
        "index": 5
      },
      {
        "dir": "down",
        "index": 0
      },
      {
        "dir": "down",
        "index": 2
      }
    ],
    "par": 4,
    "vehicles": [
      {
        "id": "hero",
        "x": 0,
        "y": 2,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#e04632",
        "accentColor": "#f8f5ec",
        "style": "hero",
        "isTarget": true
      },
      {
        "id": "v1",
        "x": 3,
        "y": 2,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#dedad0",
        "style": "sedan"
      },
      {
        "id": "v2",
        "x": 5,
        "y": 1,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#555e68",
        "style": "suv"
      },
      {
        "id": "v3",
        "x": 0,
        "y": 5,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#6e7c6d",
        "style": "suv"
      },
      {
        "id": "v4",
        "x": 2,
        "y": 3,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#bf6c5a",
        "style": "coupe"
      },
      {
        "id": "v5",
        "x": 4,
        "y": 2,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#e5b132",
        "style": "taxi"
      }
    ]
  },
  {
    "id": 4,
    "name": "Signal Lane",
    "difficulty": "Easy",
    "cols": 6,
    "rows": 7,
    "exits": [
      {
        "dir": "down",
        "index": 4
      },
      {
        "dir": "left",
        "index": 3
      },
      {
        "dir": "left",
        "index": 5
      },
      {
        "dir": "down",
        "index": 1
      },
      {
        "dir": "down",
        "index": 2
      },
      {
        "dir": "right",
        "index": 6
      }
    ],
    "par": 5,
    "vehicles": [
      {
        "id": "hero",
        "x": 4,
        "y": 0,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#e04632",
        "accentColor": "#f8f5ec",
        "style": "hero",
        "isTarget": true
      },
      {
        "id": "v1",
        "x": 3,
        "y": 3,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#555e68",
        "style": "suv"
      },
      {
        "id": "v2",
        "x": 3,
        "y": 5,
        "length": 3,
        "orientation": "h",
        "dir": "left",
        "color": "#6e7c6d",
        "style": "bus"
      },
      {
        "id": "v3",
        "x": 1,
        "y": 3,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#e5b132",
        "style": "taxi"
      },
      {
        "id": "v4",
        "x": 2,
        "y": 3,
        "length": 3,
        "orientation": "v",
        "dir": "down",
        "color": "#bf6c5a",
        "style": "bus"
      },
      {
        "id": "v5",
        "x": 2,
        "y": 1,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#3f5975",
        "style": "sedan"
      },
      {
        "id": "v6",
        "x": 4,
        "y": 6,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#4c8076",
        "style": "suv"
      }
    ]
  },
  {
    "id": 5,
    "name": "Junction Rush",
    "difficulty": "Easy",
    "cols": 6,
    "rows": 6,
    "exits": [
      {
        "dir": "right",
        "index": 3
      },
      {
        "dir": "down",
        "index": 3
      },
      {
        "dir": "up",
        "index": 5
      },
      {
        "dir": "left",
        "index": 0
      },
      {
        "dir": "down",
        "index": 1
      },
      {
        "dir": "right",
        "index": 1
      }
    ],
    "par": 6,
    "vehicles": [
      {
        "id": "hero",
        "x": 0,
        "y": 3,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#e04632",
        "accentColor": "#f8f5ec",
        "style": "hero",
        "isTarget": true
      },
      {
        "id": "v1",
        "x": 3,
        "y": 2,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#6e7c6d",
        "style": "van"
      },
      {
        "id": "v2",
        "x": 5,
        "y": 2,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#e5b132",
        "style": "taxi"
      },
      {
        "id": "v3",
        "x": 3,
        "y": 0,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#bf6c5a",
        "style": "sedan"
      },
      {
        "id": "v4",
        "x": 1,
        "y": 1,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#3f5975",
        "style": "sedan"
      },
      {
        "id": "v5",
        "x": 2,
        "y": 2,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#4f7390",
        "style": "coupe"
      },
      {
        "id": "v6",
        "x": 3,
        "y": 1,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#4c8076",
        "style": "sedan"
      },
      {
        "id": "v7",
        "x": 4,
        "y": 3,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#4c8076",
        "style": "sedan"
      }
    ]
  },
  {
    "id": 6,
    "name": "Westbound Yard",
    "difficulty": "Easy",
    "cols": 7,
    "rows": 6,
    "exits": [
      {
        "dir": "left",
        "index": 1
      },
      {
        "dir": "up",
        "index": 3
      },
      {
        "dir": "up",
        "index": 1
      },
      {
        "dir": "right",
        "index": 2
      },
      {
        "dir": "right",
        "index": 5
      }
    ],
    "par": 5,
    "vehicles": [
      {
        "id": "hero",
        "x": 5,
        "y": 1,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#e04632",
        "accentColor": "#f8f5ec",
        "style": "hero",
        "isTarget": true
      },
      {
        "id": "v1",
        "x": 3,
        "y": 0,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#e5b132",
        "style": "taxi"
      },
      {
        "id": "v2",
        "x": 1,
        "y": 0,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#bf6c5a",
        "style": "sedan"
      },
      {
        "id": "v3",
        "x": 2,
        "y": 2,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#3f5975",
        "style": "suv"
      },
      {
        "id": "v4",
        "x": 5,
        "y": 0,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#4f7390",
        "style": "coupe"
      },
      {
        "id": "v5",
        "x": 5,
        "y": 2,
        "length": 3,
        "orientation": "v",
        "dir": "up",
        "color": "#cf9a36",
        "style": "bus"
      },
      {
        "id": "v6",
        "x": 2,
        "y": 0,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#4c8076",
        "style": "sedan"
      }
    ]
  },
  {
    "id": 7,
    "name": "Market Deck",
    "difficulty": "Easy",
    "cols": 6,
    "rows": 6,
    "exits": [
      {
        "dir": "right",
        "index": 2
      },
      {
        "dir": "down",
        "index": 3
      },
      {
        "dir": "down",
        "index": 5
      },
      {
        "dir": "right",
        "index": 1
      },
      {
        "dir": "up",
        "index": 2
      },
      {
        "dir": "down",
        "index": 2
      }
    ],
    "par": 6,
    "vehicles": [
      {
        "id": "hero",
        "x": 0,
        "y": 2,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#e04632",
        "accentColor": "#f8f5ec",
        "style": "hero",
        "isTarget": true
      },
      {
        "id": "v1",
        "x": 3,
        "y": 1,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#bf6c5a",
        "style": "coupe"
      },
      {
        "id": "v2",
        "x": 5,
        "y": 2,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#3f5975",
        "style": "suv"
      },
      {
        "id": "v3",
        "x": 3,
        "y": 4,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#4f7390",
        "style": "coupe"
      },
      {
        "id": "v4",
        "x": 4,
        "y": 1,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#4c8076",
        "style": "sedan"
      },
      {
        "id": "v5",
        "x": 2,
        "y": 1,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#cf9a36",
        "style": "van"
      },
      {
        "id": "v6",
        "x": 2,
        "y": 4,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#6c5a74",
        "style": "coupe"
      }
    ]
  },
  {
    "id": 8,
    "name": "Avenue Row",
    "difficulty": "Easy",
    "cols": 6,
    "rows": 6,
    "exits": [
      {
        "dir": "left",
        "index": 1
      },
      {
        "dir": "up",
        "index": 2
      },
      {
        "dir": "up",
        "index": 5
      },
      {
        "dir": "left",
        "index": 4
      },
      {
        "dir": "right",
        "index": 5
      },
      {
        "dir": "right",
        "index": 4
      },
      {
        "dir": "down",
        "index": 2
      }
    ],
    "par": 5,
    "vehicles": [
      {
        "id": "hero",
        "x": 4,
        "y": 1,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#e04632",
        "accentColor": "#f8f5ec",
        "style": "hero",
        "isTarget": true
      },
      {
        "id": "v1",
        "x": 2,
        "y": 1,
        "length": 3,
        "orientation": "v",
        "dir": "down",
        "color": "#3f5975",
        "style": "bus"
      },
      {
        "id": "v2",
        "x": 0,
        "y": 1,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#4f7390",
        "style": "coupe"
      },
      {
        "id": "v3",
        "x": 5,
        "y": 3,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#4c8076",
        "style": "suv"
      },
      {
        "id": "v4",
        "x": 4,
        "y": 5,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#6c5a74",
        "style": "sedan"
      },
      {
        "id": "v5",
        "x": 1,
        "y": 4,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#dedad0",
        "style": "sedan"
      },
      {
        "id": "v6",
        "x": 1,
        "y": 1,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#cf9a36",
        "style": "van"
      }
    ]
  },
  {
    "id": 9,
    "name": "Grand Block",
    "difficulty": "Easy",
    "cols": 6,
    "rows": 6,
    "exits": [
      {
        "dir": "down",
        "index": 2
      },
      {
        "dir": "right",
        "index": 3
      },
      {
        "dir": "right",
        "index": 5
      },
      {
        "dir": "right",
        "index": 1
      },
      {
        "dir": "right",
        "index": 4
      },
      {
        "dir": "right",
        "index": 2
      }
    ],
    "par": 5,
    "vehicles": [
      {
        "id": "hero",
        "x": 2,
        "y": 0,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#e04632",
        "accentColor": "#f8f5ec",
        "style": "hero",
        "isTarget": true
      },
      {
        "id": "v1",
        "x": 1,
        "y": 3,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#4f7390",
        "style": "sedan"
      },
      {
        "id": "v2",
        "x": 2,
        "y": 5,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#4c8076",
        "style": "suv"
      },
      {
        "id": "v3",
        "x": 0,
        "y": 1,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#cf9a36",
        "style": "sedan"
      },
      {
        "id": "v4",
        "x": 3,
        "y": 1,
        "length": 3,
        "orientation": "h",
        "dir": "right",
        "color": "#dedad0",
        "style": "bus"
      },
      {
        "id": "v5",
        "x": 4,
        "y": 2,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#555e68",
        "style": "suv"
      },
      {
        "id": "v6",
        "x": 2,
        "y": 2,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#6c5a74",
        "style": "coupe"
      }
    ]
  },
  {
    "id": 10,
    "name": "Alley Switch",
    "difficulty": "Easy",
    "cols": 6,
    "rows": 7,
    "exits": [
      {
        "dir": "down",
        "index": 1
      },
      {
        "dir": "left",
        "index": 3
      },
      {
        "dir": "right",
        "index": 5
      },
      {
        "dir": "right",
        "index": 6
      },
      {
        "dir": "down",
        "index": 3
      }
    ],
    "par": 5,
    "vehicles": [
      {
        "id": "hero",
        "x": 1,
        "y": 0,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#e04632",
        "accentColor": "#f8f5ec",
        "style": "hero",
        "isTarget": true
      },
      {
        "id": "v1",
        "x": 1,
        "y": 3,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#4c8076",
        "style": "suv"
      },
      {
        "id": "v2",
        "x": 0,
        "y": 5,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#cf9a36",
        "style": "sedan"
      },
      {
        "id": "v3",
        "x": 1,
        "y": 6,
        "length": 3,
        "orientation": "h",
        "dir": "right",
        "color": "#6c5a74",
        "style": "bus"
      },
      {
        "id": "v4",
        "x": 3,
        "y": 5,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#dedad0",
        "style": "sedan"
      },
      {
        "id": "v5",
        "x": 3,
        "y": 0,
        "length": 3,
        "orientation": "v",
        "dir": "down",
        "color": "#555e68",
        "style": "bus"
      },
      {
        "id": "v6",
        "x": 5,
        "y": 3,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#6e7c6d",
        "style": "suv"
      }
    ]
  },
  {
    "id": 11,
    "name": "Morning Plaza",
    "difficulty": "Medium",
    "cols": 7,
    "rows": 7,
    "exits": [
      {
        "dir": "down",
        "index": 3
      },
      {
        "dir": "right",
        "index": 3
      },
      {
        "dir": "left",
        "index": 5
      },
      {
        "dir": "down",
        "index": 0
      },
      {
        "dir": "down",
        "index": 1
      },
      {
        "dir": "down",
        "index": 5
      },
      {
        "dir": "down",
        "index": 4
      },
      {
        "dir": "right",
        "index": 2
      }
    ],
    "par": 8,
    "vehicles": [
      {
        "id": "hero",
        "x": 3,
        "y": 0,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#e04632",
        "accentColor": "#f8f5ec",
        "style": "hero",
        "isTarget": true
      },
      {
        "id": "v1",
        "x": 2,
        "y": 3,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#cf9a36",
        "style": "van"
      },
      {
        "id": "v2",
        "x": 2,
        "y": 5,
        "length": 3,
        "orientation": "h",
        "dir": "left",
        "color": "#6c5a74",
        "style": "bus"
      },
      {
        "id": "v3",
        "x": 0,
        "y": 3,
        "length": 3,
        "orientation": "v",
        "dir": "down",
        "color": "#dedad0",
        "style": "bus"
      },
      {
        "id": "v4",
        "x": 4,
        "y": 3,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#555e68",
        "style": "coupe"
      },
      {
        "id": "v5",
        "x": 1,
        "y": 3,
        "length": 3,
        "orientation": "v",
        "dir": "down",
        "color": "#6e7c6d",
        "style": "bus"
      },
      {
        "id": "v6",
        "x": 5,
        "y": 4,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#e5b132",
        "style": "taxi"
      },
      {
        "id": "v7",
        "x": 1,
        "y": 1,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#bf6c5a",
        "style": "sedan"
      },
      {
        "id": "v8",
        "x": 4,
        "y": 0,
        "length": 3,
        "orientation": "v",
        "dir": "down",
        "color": "#3f5975",
        "style": "bus"
      },
      {
        "id": "v9",
        "x": 2,
        "y": 2,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#6c5a74",
        "style": "sedan"
      }
    ]
  },
  {
    "id": 12,
    "name": "Central Pass",
    "difficulty": "Medium",
    "cols": 7,
    "rows": 6,
    "exits": [
      {
        "dir": "left",
        "index": 2
      },
      {
        "dir": "up",
        "index": 3
      },
      {
        "dir": "down",
        "index": 1
      },
      {
        "dir": "right",
        "index": 1
      },
      {
        "dir": "down",
        "index": 4
      },
      {
        "dir": "down",
        "index": 6
      },
      {
        "dir": "left",
        "index": 4
      },
      {
        "dir": "left",
        "index": 1
      },
      {
        "dir": "up",
        "index": 0
      }
    ],
    "par": 9,
    "vehicles": [
      {
        "id": "hero",
        "x": 5,
        "y": 2,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#e04632",
        "accentColor": "#f8f5ec",
        "style": "hero",
        "isTarget": true
      },
      {
        "id": "v1",
        "x": 3,
        "y": 2,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#6c5a74",
        "style": "sedan"
      },
      {
        "id": "v2",
        "x": 1,
        "y": 2,
        "length": 3,
        "orientation": "v",
        "dir": "down",
        "color": "#dedad0",
        "style": "bus"
      },
      {
        "id": "v3",
        "x": 1,
        "y": 5,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#555e68",
        "style": "coupe"
      },
      {
        "id": "v4",
        "x": 0,
        "y": 1,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#6e7c6d",
        "style": "suv"
      },
      {
        "id": "v5",
        "x": 4,
        "y": 2,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#e5b132",
        "style": "taxi"
      },
      {
        "id": "v6",
        "x": 3,
        "y": 0,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#bf6c5a",
        "style": "coupe"
      },
      {
        "id": "v7",
        "x": 3,
        "y": 4,
        "length": 3,
        "orientation": "h",
        "dir": "left",
        "color": "#4f7390",
        "style": "bus"
      },
      {
        "id": "v8",
        "x": 6,
        "y": 3,
        "length": 3,
        "orientation": "v",
        "dir": "down",
        "color": "#3f5975",
        "style": "bus"
      },
      {
        "id": "v9",
        "x": 0,
        "y": 2,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#dedad0",
        "style": "van"
      }
    ]
  },
  {
    "id": 13,
    "name": "Crosswalk Bay",
    "difficulty": "Medium",
    "cols": 6,
    "rows": 7,
    "exits": [
      {
        "dir": "down",
        "index": 3
      },
      {
        "dir": "right",
        "index": 5
      },
      {
        "dir": "down",
        "index": 0
      },
      {
        "dir": "right",
        "index": 2
      }
    ],
    "par": 7,
    "vehicles": [
      {
        "id": "hero",
        "x": 3,
        "y": 0,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#e04632",
        "accentColor": "#f8f5ec",
        "style": "hero",
        "isTarget": true
      },
      {
        "id": "v1",
        "x": 3,
        "y": 3,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#dedad0",
        "style": "van"
      },
      {
        "id": "v2",
        "x": 3,
        "y": 5,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#555e68",
        "style": "suv"
      },
      {
        "id": "v3",
        "x": 0,
        "y": 5,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#6e7c6d",
        "style": "suv"
      },
      {
        "id": "v4",
        "x": 5,
        "y": 0,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#e5b132",
        "style": "taxi"
      },
      {
        "id": "v5",
        "x": 4,
        "y": 1,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#bf6c5a",
        "style": "sedan"
      },
      {
        "id": "v6",
        "x": 0,
        "y": 4,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#3f5975",
        "style": "suv"
      },
      {
        "id": "v7",
        "x": 1,
        "y": 5,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#4f7390",
        "style": "sedan"
      },
      {
        "id": "v8",
        "x": 1,
        "y": 0,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#4c8076",
        "style": "sedan"
      },
      {
        "id": "v9",
        "x": 3,
        "y": 6,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#cf9a36",
        "style": "sedan"
      },
      {
        "id": "v10",
        "x": 2,
        "y": 3,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#6c5a74",
        "style": "sedan"
      },
      {
        "id": "v11",
        "x": 2,
        "y": 2,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#bf6c5a",
        "style": "sedan"
      }
    ]
  },
  {
    "id": 14,
    "name": "Union Core",
    "difficulty": "Medium",
    "cols": 7,
    "rows": 6,
    "exits": [
      {
        "dir": "up",
        "index": 4
      },
      {
        "dir": "left",
        "index": 2
      },
      {
        "dir": "left",
        "index": 0
      },
      {
        "dir": "right",
        "index": 1
      },
      {
        "dir": "up",
        "index": 6
      },
      {
        "dir": "left",
        "index": 4
      },
      {
        "dir": "up",
        "index": 0
      },
      {
        "dir": "left",
        "index": 5
      },
      {
        "dir": "up",
        "index": 2
      }
    ],
    "par": 7,
    "vehicles": [
      {
        "id": "hero",
        "x": 4,
        "y": 4,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#e04632",
        "accentColor": "#f8f5ec",
        "style": "hero",
        "isTarget": true
      },
      {
        "id": "v1",
        "x": 4,
        "y": 2,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#555e68",
        "style": "suv"
      },
      {
        "id": "v2",
        "x": 3,
        "y": 0,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#6e7c6d",
        "style": "suv"
      },
      {
        "id": "v3",
        "x": 4,
        "y": 1,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#e5b132",
        "style": "taxi"
      },
      {
        "id": "v4",
        "x": 1,
        "y": 5,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#3f5975",
        "style": "sedan"
      },
      {
        "id": "v5",
        "x": 0,
        "y": 4,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#cf9a36",
        "style": "sedan"
      },
      {
        "id": "v6",
        "x": 0,
        "y": 0,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#6c5a74",
        "style": "coupe"
      },
      {
        "id": "v7",
        "x": 4,
        "y": 3,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#4c8076",
        "style": "sedan"
      },
      {
        "id": "v8",
        "x": 6,
        "y": 1,
        "length": 3,
        "orientation": "v",
        "dir": "up",
        "color": "#bf6c5a",
        "style": "bus"
      },
      {
        "id": "v9",
        "x": 2,
        "y": 0,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#4f7390",
        "style": "coupe"
      }
    ]
  },
  {
    "id": 15,
    "name": "Transit Ramp",
    "difficulty": "Medium",
    "cols": 6,
    "rows": 6,
    "exits": [
      {
        "dir": "down",
        "index": 3
      },
      {
        "dir": "left",
        "index": 3
      },
      {
        "dir": "right",
        "index": 5
      },
      {
        "dir": "up",
        "index": 0
      },
      {
        "dir": "down",
        "index": 2
      },
      {
        "dir": "left",
        "index": 4
      },
      {
        "dir": "left",
        "index": 2
      },
      {
        "dir": "up",
        "index": 1
      }
    ],
    "par": 7,
    "vehicles": [
      {
        "id": "hero",
        "x": 3,
        "y": 0,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#e04632",
        "accentColor": "#f8f5ec",
        "style": "hero",
        "isTarget": true
      },
      {
        "id": "v1",
        "x": 2,
        "y": 3,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#6e7c6d",
        "style": "suv"
      },
      {
        "id": "v2",
        "x": 3,
        "y": 5,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#e5b132",
        "style": "taxi"
      },
      {
        "id": "v3",
        "x": 4,
        "y": 3,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#bf6c5a",
        "style": "sedan"
      },
      {
        "id": "v4",
        "x": 0,
        "y": 0,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#4f7390",
        "style": "coupe"
      },
      {
        "id": "v5",
        "x": 2,
        "y": 0,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#4c8076",
        "style": "suv"
      },
      {
        "id": "v6",
        "x": 3,
        "y": 2,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#4c8076",
        "style": "suv"
      },
      {
        "id": "v7",
        "x": 1,
        "y": 2,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#3f5975",
        "style": "suv"
      },
      {
        "id": "v8",
        "x": 1,
        "y": 0,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#cf9a36",
        "style": "sedan"
      },
      {
        "id": "v9",
        "x": 3,
        "y": 4,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#cf9a36",
        "style": "van"
      }
    ]
  },
  {
    "id": 16,
    "name": "Corner Gate",
    "difficulty": "Medium",
    "cols": 6,
    "rows": 6,
    "exits": [
      {
        "dir": "right",
        "index": 4
      },
      {
        "dir": "up",
        "index": 3
      },
      {
        "dir": "down",
        "index": 5
      },
      {
        "dir": "down",
        "index": 3
      },
      {
        "dir": "up",
        "index": 2
      },
      {
        "dir": "up",
        "index": 4
      },
      {
        "dir": "left",
        "index": 0
      },
      {
        "dir": "left",
        "index": 2
      },
      {
        "dir": "right",
        "index": 5
      }
    ],
    "par": 7,
    "vehicles": [
      {
        "id": "hero",
        "x": 0,
        "y": 4,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#e04632",
        "accentColor": "#f8f5ec",
        "style": "hero",
        "isTarget": true
      },
      {
        "id": "v1",
        "x": 3,
        "y": 3,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#e5b132",
        "style": "taxi"
      },
      {
        "id": "v2",
        "x": 5,
        "y": 4,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#bf6c5a",
        "style": "sedan"
      },
      {
        "id": "v3",
        "x": 4,
        "y": 1,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#3f5975",
        "style": "suv"
      },
      {
        "id": "v4",
        "x": 3,
        "y": 0,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#4f7390",
        "style": "sedan"
      },
      {
        "id": "v5",
        "x": 2,
        "y": 3,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#4c8076",
        "style": "sedan"
      },
      {
        "id": "v6",
        "x": 4,
        "y": 3,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#cf9a36",
        "style": "van"
      },
      {
        "id": "v7",
        "x": 4,
        "y": 0,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#6c5a74",
        "style": "sedan"
      },
      {
        "id": "v8",
        "x": 3,
        "y": 2,
        "length": 3,
        "orientation": "h",
        "dir": "left",
        "color": "#4c8076",
        "style": "bus"
      },
      {
        "id": "v9",
        "x": 2,
        "y": 5,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#cf9a36",
        "style": "sedan"
      },
      {
        "id": "v10",
        "x": 0,
        "y": 0,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#dedad0",
        "style": "van"
      },
      {
        "id": "v11",
        "x": 2,
        "y": 1,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#6e7c6d",
        "style": "suv"
      }
    ]
  },
  {
    "id": 17,
    "name": "Eastbound Hub",
    "difficulty": "Medium",
    "cols": 6,
    "rows": 7,
    "exits": [
      {
        "dir": "left",
        "index": 3
      },
      {
        "dir": "up",
        "index": 2
      },
      {
        "dir": "left",
        "index": 6
      },
      {
        "dir": "right",
        "index": 0
      },
      {
        "dir": "down",
        "index": 0
      }
    ],
    "par": 7,
    "vehicles": [
      {
        "id": "hero",
        "x": 4,
        "y": 3,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#e04632",
        "accentColor": "#f8f5ec",
        "style": "hero",
        "isTarget": true
      },
      {
        "id": "v1",
        "x": 2,
        "y": 3,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#bf6c5a",
        "style": "coupe"
      },
      {
        "id": "v2",
        "x": 0,
        "y": 3,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#3f5975",
        "style": "sedan"
      },
      {
        "id": "v3",
        "x": 1,
        "y": 2,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#4f7390",
        "style": "sedan"
      },
      {
        "id": "v4",
        "x": 0,
        "y": 1,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#4c8076",
        "style": "suv"
      },
      {
        "id": "v5",
        "x": 1,
        "y": 6,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#6c5a74",
        "style": "coupe"
      },
      {
        "id": "v6",
        "x": 3,
        "y": 1,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#dedad0",
        "style": "sedan"
      },
      {
        "id": "v7",
        "x": 1,
        "y": 0,
        "length": 3,
        "orientation": "h",
        "dir": "right",
        "color": "#555e68",
        "style": "bus"
      },
      {
        "id": "v8",
        "x": 2,
        "y": 1,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#cf9a36",
        "style": "sedan"
      },
      {
        "id": "v9",
        "x": 0,
        "y": 5,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#cf9a36",
        "style": "van"
      }
    ]
  },
  {
    "id": 18,
    "name": "Midtown Jam",
    "difficulty": "Medium",
    "cols": 6,
    "rows": 6,
    "exits": [
      {
        "dir": "up",
        "index": 3
      },
      {
        "dir": "left",
        "index": 2
      },
      {
        "dir": "right",
        "index": 0
      },
      {
        "dir": "right",
        "index": 3
      },
      {
        "dir": "up",
        "index": 1
      },
      {
        "dir": "up",
        "index": 5
      },
      {
        "dir": "up",
        "index": 4
      }
    ],
    "par": 8,
    "vehicles": [
      {
        "id": "hero",
        "x": 3,
        "y": 4,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#e04632",
        "accentColor": "#f8f5ec",
        "style": "hero",
        "isTarget": true
      },
      {
        "id": "v1",
        "x": 2,
        "y": 2,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#3f5975",
        "style": "suv"
      },
      {
        "id": "v2",
        "x": 1,
        "y": 0,
        "length": 3,
        "orientation": "h",
        "dir": "right",
        "color": "#4f7390",
        "style": "bus"
      },
      {
        "id": "v3",
        "x": 1,
        "y": 5,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#4c8076",
        "style": "suv"
      },
      {
        "id": "v4",
        "x": 4,
        "y": 5,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#cf9a36",
        "style": "sedan"
      },
      {
        "id": "v5",
        "x": 1,
        "y": 3,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#6c5a74",
        "style": "coupe"
      },
      {
        "id": "v6",
        "x": 2,
        "y": 1,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#dedad0",
        "style": "van"
      },
      {
        "id": "v7",
        "x": 0,
        "y": 2,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#6e7c6d",
        "style": "suv"
      },
      {
        "id": "v8",
        "x": 3,
        "y": 3,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#cf9a36",
        "style": "van"
      },
      {
        "id": "v9",
        "x": 1,
        "y": 1,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#555e68",
        "style": "coupe"
      },
      {
        "id": "v10",
        "x": 5,
        "y": 1,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#6c5a74",
        "style": "sedan"
      },
      {
        "id": "v11",
        "x": 4,
        "y": 0,
        "length": 3,
        "orientation": "v",
        "dir": "up",
        "color": "#dedad0",
        "style": "bus"
      }
    ]
  },
  {
    "id": 19,
    "name": "Plaza Ring",
    "difficulty": "Medium",
    "cols": 7,
    "rows": 6,
    "exits": [
      {
        "dir": "up",
        "index": 3
      },
      {
        "dir": "right",
        "index": 2
      },
      {
        "dir": "left",
        "index": 0
      },
      {
        "dir": "right",
        "index": 4
      },
      {
        "dir": "down",
        "index": 0
      },
      {
        "dir": "up",
        "index": 4
      },
      {
        "dir": "up",
        "index": 1
      },
      {
        "dir": "up",
        "index": 6
      },
      {
        "dir": "down",
        "index": 4
      },
      {
        "dir": "down",
        "index": 2
      }
    ],
    "par": 6,
    "vehicles": [
      {
        "id": "hero",
        "x": 3,
        "y": 4,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#e04632",
        "accentColor": "#f8f5ec",
        "style": "hero",
        "isTarget": true
      },
      {
        "id": "v1",
        "x": 2,
        "y": 2,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#4f7390",
        "style": "coupe"
      },
      {
        "id": "v2",
        "x": 3,
        "y": 0,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#4c8076",
        "style": "sedan"
      },
      {
        "id": "v3",
        "x": 5,
        "y": 4,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#cf9a36",
        "style": "van"
      },
      {
        "id": "v4",
        "x": 0,
        "y": 4,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#6c5a74",
        "style": "coupe"
      },
      {
        "id": "v5",
        "x": 4,
        "y": 2,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#dedad0",
        "style": "van"
      },
      {
        "id": "v6",
        "x": 1,
        "y": 2,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#555e68",
        "style": "coupe"
      },
      {
        "id": "v7",
        "x": 6,
        "y": 1,
        "length": 3,
        "orientation": "v",
        "dir": "up",
        "color": "#6e7c6d",
        "style": "bus"
      },
      {
        "id": "v8",
        "x": 3,
        "y": 1,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#4c8076",
        "style": "sedan"
      },
      {
        "id": "v9",
        "x": 2,
        "y": 0,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#4f7390",
        "style": "sedan"
      }
    ]
  },
  {
    "id": 20,
    "name": "Summit Cross",
    "difficulty": "Medium",
    "cols": 7,
    "rows": 7,
    "exits": [
      {
        "dir": "down",
        "index": 4
      },
      {
        "dir": "left",
        "index": 3
      },
      {
        "dir": "left",
        "index": 5
      },
      {
        "dir": "down",
        "index": 2
      },
      {
        "dir": "right",
        "index": 0
      },
      {
        "dir": "up",
        "index": 3
      }
    ],
    "par": 9,
    "vehicles": [
      {
        "id": "hero",
        "x": 4,
        "y": 0,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#e04632",
        "accentColor": "#f8f5ec",
        "style": "hero",
        "isTarget": true
      },
      {
        "id": "v1",
        "x": 4,
        "y": 3,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#4c8076",
        "style": "sedan"
      },
      {
        "id": "v2",
        "x": 3,
        "y": 5,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#cf9a36",
        "style": "van"
      },
      {
        "id": "v3",
        "x": 0,
        "y": 3,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#6c5a74",
        "style": "sedan"
      },
      {
        "id": "v4",
        "x": 1,
        "y": 3,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#555e68",
        "style": "suv"
      },
      {
        "id": "v5",
        "x": 2,
        "y": 4,
        "length": 3,
        "orientation": "v",
        "dir": "down",
        "color": "#e5b132",
        "style": "bus"
      },
      {
        "id": "v6",
        "x": 5,
        "y": 0,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#bf6c5a",
        "style": "sedan"
      },
      {
        "id": "v7",
        "x": 0,
        "y": 1,
        "length": 3,
        "orientation": "h",
        "dir": "right",
        "color": "#dedad0",
        "style": "bus"
      },
      {
        "id": "v8",
        "x": 3,
        "y": 1,
        "length": 3,
        "orientation": "v",
        "dir": "up",
        "color": "#4c8076",
        "style": "bus"
      },
      {
        "id": "v9",
        "x": 4,
        "y": 4,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#6e7c6d",
        "style": "van"
      }
    ]
  },
  {
    "id": 21,
    "name": "Gridlock Lock",
    "difficulty": "Medium",
    "cols": 6,
    "rows": 6,
    "exits": [
      {
        "dir": "down",
        "index": 2
      },
      {
        "dir": "left",
        "index": 3
      },
      {
        "dir": "right",
        "index": 5
      },
      {
        "dir": "left",
        "index": 1
      },
      {
        "dir": "right",
        "index": 0
      },
      {
        "dir": "up",
        "index": 0
      }
    ],
    "par": 9,
    "vehicles": [
      {
        "id": "hero",
        "x": 2,
        "y": 0,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#e04632",
        "accentColor": "#f8f5ec",
        "style": "hero",
        "isTarget": true
      },
      {
        "id": "v1",
        "x": 2,
        "y": 3,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#cf9a36",
        "style": "van"
      },
      {
        "id": "v2",
        "x": 0,
        "y": 5,
        "length": 3,
        "orientation": "h",
        "dir": "right",
        "color": "#6c5a74",
        "style": "bus"
      },
      {
        "id": "v3",
        "x": 3,
        "y": 1,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#555e68",
        "style": "coupe"
      },
      {
        "id": "v4",
        "x": 4,
        "y": 3,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#e5b132",
        "style": "taxi"
      },
      {
        "id": "v5",
        "x": 3,
        "y": 0,
        "length": 3,
        "orientation": "h",
        "dir": "right",
        "color": "#bf6c5a",
        "style": "bus"
      },
      {
        "id": "v6",
        "x": 0,
        "y": 3,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#3f5975",
        "style": "sedan"
      },
      {
        "id": "v7",
        "x": 1,
        "y": 1,
        "length": 3,
        "orientation": "v",
        "dir": "up",
        "color": "#dedad0",
        "style": "bus"
      },
      {
        "id": "v8",
        "x": 0,
        "y": 0,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#4c8076",
        "style": "suv"
      },
      {
        "id": "v9",
        "x": 0,
        "y": 1,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#6e7c6d",
        "style": "van"
      }
    ]
  },
  {
    "id": 22,
    "name": "Exchange Lot",
    "difficulty": "Medium",
    "cols": 6,
    "rows": 7,
    "exits": [
      {
        "dir": "up",
        "index": 2
      },
      {
        "dir": "left",
        "index": 3
      },
      {
        "dir": "left",
        "index": 1
      },
      {
        "dir": "down",
        "index": 5
      },
      {
        "dir": "right",
        "index": 2
      },
      {
        "dir": "right",
        "index": 0
      }
    ],
    "par": 9,
    "vehicles": [
      {
        "id": "hero",
        "x": 2,
        "y": 5,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#e04632",
        "accentColor": "#f8f5ec",
        "style": "hero",
        "isTarget": true
      },
      {
        "id": "v1",
        "x": 1,
        "y": 3,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#6c5a74",
        "style": "coupe"
      },
      {
        "id": "v2",
        "x": 1,
        "y": 1,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#dedad0",
        "style": "van"
      },
      {
        "id": "v3",
        "x": 4,
        "y": 1,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#555e68",
        "style": "suv"
      },
      {
        "id": "v4",
        "x": 1,
        "y": 0,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#6e7c6d",
        "style": "suv"
      },
      {
        "id": "v5",
        "x": 1,
        "y": 4,
        "length": 3,
        "orientation": "v",
        "dir": "up",
        "color": "#3f5975",
        "style": "bus"
      },
      {
        "id": "v6",
        "x": 5,
        "y": 1,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#4f7390",
        "style": "coupe"
      },
      {
        "id": "v7",
        "x": 2,
        "y": 4,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#4c8076",
        "style": "suv"
      },
      {
        "id": "v8",
        "x": 2,
        "y": 2,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#bf6c5a",
        "style": "sedan"
      },
      {
        "id": "v9",
        "x": 5,
        "y": 3,
        "length": 3,
        "orientation": "v",
        "dir": "up",
        "color": "#e5b132",
        "style": "bus"
      },
      {
        "id": "v10",
        "x": 4,
        "y": 0,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#6e7c6d",
        "style": "van"
      }
    ]
  },
  {
    "id": 23,
    "name": "Tower Turn",
    "difficulty": "Medium",
    "cols": 7,
    "rows": 7,
    "exits": [
      {
        "dir": "left",
        "index": 3
      },
      {
        "dir": "up",
        "index": 3
      },
      {
        "dir": "left",
        "index": 5
      },
      {
        "dir": "down",
        "index": 6
      }
    ],
    "par": 9,
    "vehicles": [
      {
        "id": "hero",
        "x": 5,
        "y": 3,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#e04632",
        "accentColor": "#f8f5ec",
        "style": "hero",
        "isTarget": true
      },
      {
        "id": "v1",
        "x": 3,
        "y": 2,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#dedad0",
        "style": "van"
      },
      {
        "id": "v2",
        "x": 1,
        "y": 3,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#555e68",
        "style": "coupe"
      },
      {
        "id": "v3",
        "x": 6,
        "y": 0,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#6e7c6d",
        "style": "suv"
      },
      {
        "id": "v4",
        "x": 0,
        "y": 5,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#e5b132",
        "style": "taxi"
      },
      {
        "id": "v5",
        "x": 5,
        "y": 5,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#bf6c5a",
        "style": "sedan"
      },
      {
        "id": "v6",
        "x": 3,
        "y": 5,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#3f5975",
        "style": "sedan"
      },
      {
        "id": "v7",
        "x": 1,
        "y": 0,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#4f7390",
        "style": "coupe"
      },
      {
        "id": "v8",
        "x": 3,
        "y": 0,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#cf9a36",
        "style": "van"
      },
      {
        "id": "v9",
        "x": 4,
        "y": 3,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#cf9a36",
        "style": "sedan"
      },
      {
        "id": "v10",
        "x": 2,
        "y": 1,
        "length": 3,
        "orientation": "v",
        "dir": "up",
        "color": "#4c8076",
        "style": "bus"
      }
    ]
  },
  {
    "id": 24,
    "name": "Metro Lane",
    "difficulty": "Medium",
    "cols": 7,
    "rows": 6,
    "exits": [
      {
        "dir": "up",
        "index": 2
      },
      {
        "dir": "left",
        "index": 0
      },
      {
        "dir": "left",
        "index": 1
      },
      {
        "dir": "down",
        "index": 3
      },
      {
        "dir": "down",
        "index": 5
      },
      {
        "dir": "right",
        "index": 3
      }
    ],
    "par": 9,
    "vehicles": [
      {
        "id": "hero",
        "x": 2,
        "y": 4,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#e04632",
        "accentColor": "#f8f5ec",
        "style": "hero",
        "isTarget": true
      },
      {
        "id": "v1",
        "x": 1,
        "y": 2,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#555e68",
        "style": "coupe"
      },
      {
        "id": "v2",
        "x": 1,
        "y": 0,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#6e7c6d",
        "style": "van"
      },
      {
        "id": "v3",
        "x": 0,
        "y": 3,
        "length": 3,
        "orientation": "v",
        "dir": "up",
        "color": "#e5b132",
        "style": "bus"
      },
      {
        "id": "v4",
        "x": 0,
        "y": 1,
        "length": 3,
        "orientation": "h",
        "dir": "left",
        "color": "#bf6c5a",
        "style": "bus"
      },
      {
        "id": "v5",
        "x": 4,
        "y": 4,
        "length": 3,
        "orientation": "h",
        "dir": "left",
        "color": "#3f5975",
        "style": "bus"
      },
      {
        "id": "v6",
        "x": 3,
        "y": 3,
        "length": 3,
        "orientation": "v",
        "dir": "down",
        "color": "#4f7390",
        "style": "bus"
      },
      {
        "id": "v7",
        "x": 5,
        "y": 0,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#4c8076",
        "style": "sedan"
      },
      {
        "id": "v8",
        "x": 1,
        "y": 3,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#6c5a74",
        "style": "coupe"
      },
      {
        "id": "v9",
        "x": 3,
        "y": 0,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#cf9a36",
        "style": "van"
      },
      {
        "id": "v10",
        "x": 6,
        "y": 0,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#6c5a74",
        "style": "coupe"
      },
      {
        "id": "v11",
        "x": 3,
        "y": 1,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#cf9a36",
        "style": "sedan"
      }
    ]
  },
  {
    "id": 25,
    "name": "Arcade Rush",
    "difficulty": "Medium",
    "cols": 7,
    "rows": 6,
    "exits": [
      {
        "dir": "right",
        "index": 2
      },
      {
        "dir": "up",
        "index": 3
      },
      {
        "dir": "up",
        "index": 5
      },
      {
        "dir": "up",
        "index": 2
      },
      {
        "dir": "left",
        "index": 5
      },
      {
        "dir": "right",
        "index": 1
      },
      {
        "dir": "up",
        "index": 4
      },
      {
        "dir": "right",
        "index": 0
      }
    ],
    "par": 6,
    "vehicles": [
      {
        "id": "hero",
        "x": 0,
        "y": 2,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#e04632",
        "accentColor": "#f8f5ec",
        "style": "hero",
        "isTarget": true
      },
      {
        "id": "v1",
        "x": 3,
        "y": 2,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#6e7c6d",
        "style": "suv"
      },
      {
        "id": "v2",
        "x": 5,
        "y": 2,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#e5b132",
        "style": "taxi"
      },
      {
        "id": "v3",
        "x": 2,
        "y": 0,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#bf6c5a",
        "style": "sedan"
      },
      {
        "id": "v4",
        "x": 2,
        "y": 5,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#3f5975",
        "style": "sedan"
      },
      {
        "id": "v5",
        "x": 0,
        "y": 1,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#4f7390",
        "style": "coupe"
      },
      {
        "id": "v6",
        "x": 3,
        "y": 0,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#cf9a36",
        "style": "sedan"
      },
      {
        "id": "v7",
        "x": 5,
        "y": 4,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#6c5a74",
        "style": "sedan"
      },
      {
        "id": "v8",
        "x": 4,
        "y": 1,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#4c8076",
        "style": "suv"
      },
      {
        "id": "v9",
        "x": 2,
        "y": 2,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#6c5a74",
        "style": "coupe"
      }
    ]
  },
  {
    "id": 26,
    "name": "Apex Yard",
    "difficulty": "Hard",
    "cols": 7,
    "rows": 7,
    "exits": [
      {
        "dir": "right",
        "index": 4
      },
      {
        "dir": "down",
        "index": 3
      },
      {
        "dir": "down",
        "index": 5
      },
      {
        "dir": "right",
        "index": 0
      },
      {
        "dir": "left",
        "index": 2
      },
      {
        "dir": "left",
        "index": 1
      },
      {
        "dir": "right",
        "index": 5
      },
      {
        "dir": "right",
        "index": 6
      },
      {
        "dir": "down",
        "index": 6
      },
      {
        "dir": "right",
        "index": 1
      },
      {
        "dir": "down",
        "index": 4
      }
    ],
    "par": 9,
    "vehicles": [
      {
        "id": "hero",
        "x": 0,
        "y": 4,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#e04632",
        "accentColor": "#f8f5ec",
        "style": "hero",
        "isTarget": true
      },
      {
        "id": "v1",
        "x": 3,
        "y": 3,
        "length": 3,
        "orientation": "v",
        "dir": "down",
        "color": "#e5b132",
        "style": "bus"
      },
      {
        "id": "v2",
        "x": 5,
        "y": 3,
        "length": 3,
        "orientation": "v",
        "dir": "down",
        "color": "#bf6c5a",
        "style": "bus"
      },
      {
        "id": "v3",
        "x": 2,
        "y": 6,
        "length": 3,
        "orientation": "h",
        "dir": "right",
        "color": "#3f5975",
        "style": "bus"
      },
      {
        "id": "v4",
        "x": 3,
        "y": 2,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#4f7390",
        "style": "sedan"
      },
      {
        "id": "v5",
        "x": 2,
        "y": 0,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#4c8076",
        "style": "suv"
      },
      {
        "id": "v6",
        "x": 2,
        "y": 3,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#cf9a36",
        "style": "sedan"
      },
      {
        "id": "v7",
        "x": 5,
        "y": 2,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#6c5a74",
        "style": "coupe"
      },
      {
        "id": "v8",
        "x": 1,
        "y": 1,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#dedad0",
        "style": "van"
      },
      {
        "id": "v9",
        "x": 1,
        "y": 5,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#4c8076",
        "style": "sedan"
      },
      {
        "id": "v10",
        "x": 5,
        "y": 6,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#bf6c5a",
        "style": "coupe"
      },
      {
        "id": "v11",
        "x": 6,
        "y": 4,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#4f7390",
        "style": "coupe"
      },
      {
        "id": "v12",
        "x": 4,
        "y": 4,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#555e68",
        "style": "coupe"
      }
    ]
  },
  {
    "id": 27,
    "name": "Overpass Deck",
    "difficulty": "Hard",
    "cols": 8,
    "rows": 8,
    "exits": [
      {
        "dir": "up",
        "index": 5
      },
      {
        "dir": "left",
        "index": 4
      },
      {
        "dir": "right",
        "index": 2
      },
      {
        "dir": "right",
        "index": 0
      },
      {
        "dir": "left",
        "index": 2
      },
      {
        "dir": "up",
        "index": 3
      },
      {
        "dir": "up",
        "index": 0
      }
    ],
    "par": 6,
    "vehicles": [
      {
        "id": "hero",
        "x": 5,
        "y": 6,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#e04632",
        "accentColor": "#f8f5ec",
        "style": "hero",
        "isTarget": true
      },
      {
        "id": "v1",
        "x": 4,
        "y": 4,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#bf6c5a",
        "style": "coupe"
      },
      {
        "id": "v2",
        "x": 4,
        "y": 2,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#3f5975",
        "style": "suv"
      },
      {
        "id": "v3",
        "x": 5,
        "y": 0,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#4f7390",
        "style": "sedan"
      },
      {
        "id": "v4",
        "x": 7,
        "y": 3,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#4c8076",
        "style": "suv"
      },
      {
        "id": "v5",
        "x": 3,
        "y": 4,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#6c5a74",
        "style": "sedan"
      },
      {
        "id": "v6",
        "x": 0,
        "y": 0,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#dedad0",
        "style": "sedan"
      },
      {
        "id": "v7",
        "x": 1,
        "y": 2,
        "length": 3,
        "orientation": "h",
        "dir": "left",
        "color": "#cf9a36",
        "style": "bus"
      }
    ]
  },
  {
    "id": 28,
    "name": "Loop Row",
    "difficulty": "Hard",
    "cols": 7,
    "rows": 8,
    "exits": [
      {
        "dir": "left",
        "index": 2
      },
      {
        "dir": "down",
        "index": 3
      },
      {
        "dir": "down",
        "index": 1
      },
      {
        "dir": "left",
        "index": 1
      },
      {
        "dir": "up",
        "index": 2
      },
      {
        "dir": "right",
        "index": 4
      },
      {
        "dir": "left",
        "index": 7
      },
      {
        "dir": "up",
        "index": 3
      }
    ],
    "par": 5,
    "vehicles": [
      {
        "id": "hero",
        "x": 5,
        "y": 2,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#e04632",
        "accentColor": "#f8f5ec",
        "style": "hero",
        "isTarget": true
      },
      {
        "id": "v1",
        "x": 3,
        "y": 2,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#3f5975",
        "style": "suv"
      },
      {
        "id": "v2",
        "x": 1,
        "y": 2,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#4f7390",
        "style": "coupe"
      },
      {
        "id": "v3",
        "x": 3,
        "y": 7,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#4c8076",
        "style": "suv"
      },
      {
        "id": "v4",
        "x": 1,
        "y": 1,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#cf9a36",
        "style": "sedan"
      },
      {
        "id": "v5",
        "x": 2,
        "y": 5,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#6c5a74",
        "style": "sedan"
      },
      {
        "id": "v6",
        "x": 1,
        "y": 4,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#dedad0",
        "style": "sedan"
      },
      {
        "id": "v7",
        "x": 5,
        "y": 7,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#555e68",
        "style": "suv"
      },
      {
        "id": "v8",
        "x": 3,
        "y": 5,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#4c8076",
        "style": "sedan"
      },
      {
        "id": "v9",
        "x": 3,
        "y": 4,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#555e68",
        "style": "coupe"
      }
    ]
  },
  {
    "id": 29,
    "name": "Station Block",
    "difficulty": "Hard",
    "cols": 7,
    "rows": 7,
    "exits": [
      {
        "dir": "right",
        "index": 5
      },
      {
        "dir": "down",
        "index": 3
      },
      {
        "dir": "up",
        "index": 5
      },
      {
        "dir": "left",
        "index": 1
      },
      {
        "dir": "left",
        "index": 0
      },
      {
        "dir": "up",
        "index": 0
      },
      {
        "dir": "down",
        "index": 4
      },
      {
        "dir": "down",
        "index": 2
      },
      {
        "dir": "down",
        "index": 6
      },
      {
        "dir": "right",
        "index": 0
      }
    ],
    "par": 6,
    "vehicles": [
      {
        "id": "hero",
        "x": 0,
        "y": 5,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#e04632",
        "accentColor": "#f8f5ec",
        "style": "hero",
        "isTarget": true
      },
      {
        "id": "v1",
        "x": 3,
        "y": 4,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#4f7390",
        "style": "coupe"
      },
      {
        "id": "v2",
        "x": 5,
        "y": 5,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#4c8076",
        "style": "suv"
      },
      {
        "id": "v3",
        "x": 2,
        "y": 1,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#cf9a36",
        "style": "van"
      },
      {
        "id": "v4",
        "x": 6,
        "y": 3,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#6c5a74",
        "style": "sedan"
      },
      {
        "id": "v5",
        "x": 0,
        "y": 0,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#dedad0",
        "style": "sedan"
      },
      {
        "id": "v6",
        "x": 1,
        "y": 1,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#555e68",
        "style": "suv"
      },
      {
        "id": "v7",
        "x": 0,
        "y": 1,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#6e7c6d",
        "style": "suv"
      },
      {
        "id": "v8",
        "x": 4,
        "y": 4,
        "length": 3,
        "orientation": "v",
        "dir": "down",
        "color": "#4c8076",
        "style": "bus"
      },
      {
        "id": "v9",
        "x": 2,
        "y": 4,
        "length": 3,
        "orientation": "v",
        "dir": "down",
        "color": "#dedad0",
        "style": "bus"
      },
      {
        "id": "v10",
        "x": 6,
        "y": 5,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#6e7c6d",
        "style": "van"
      },
      {
        "id": "v11",
        "x": 4,
        "y": 1,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#e5b132",
        "style": "taxi"
      },
      {
        "id": "v12",
        "x": 5,
        "y": 0,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#bf6c5a",
        "style": "coupe"
      }
    ]
  },
  {
    "id": 30,
    "name": "Bridge Switch",
    "difficulty": "Hard",
    "cols": 8,
    "rows": 7,
    "exits": [
      {
        "dir": "up",
        "index": 4
      },
      {
        "dir": "right",
        "index": 3
      },
      {
        "dir": "left",
        "index": 1
      },
      {
        "dir": "down",
        "index": 7
      },
      {
        "dir": "left",
        "index": 2
      },
      {
        "dir": "up",
        "index": 3
      },
      {
        "dir": "left",
        "index": 6
      }
    ],
    "par": 6,
    "vehicles": [
      {
        "id": "hero",
        "x": 4,
        "y": 5,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#e04632",
        "accentColor": "#f8f5ec",
        "style": "hero",
        "isTarget": true
      },
      {
        "id": "v1",
        "x": 4,
        "y": 3,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#4c8076",
        "style": "sedan"
      },
      {
        "id": "v2",
        "x": 3,
        "y": 1,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#cf9a36",
        "style": "van"
      },
      {
        "id": "v3",
        "x": 7,
        "y": 4,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#6c5a74",
        "style": "coupe"
      },
      {
        "id": "v4",
        "x": 5,
        "y": 4,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#dedad0",
        "style": "van"
      },
      {
        "id": "v5",
        "x": 0,
        "y": 2,
        "length": 3,
        "orientation": "h",
        "dir": "right",
        "color": "#555e68",
        "style": "bus"
      },
      {
        "id": "v6",
        "x": 3,
        "y": 3,
        "length": 3,
        "orientation": "v",
        "dir": "up",
        "color": "#6e7c6d",
        "style": "bus"
      },
      {
        "id": "v7",
        "x": 0,
        "y": 6,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#e5b132",
        "style": "taxi"
      },
      {
        "id": "v8",
        "x": 6,
        "y": 0,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#bf6c5a",
        "style": "sedan"
      },
      {
        "id": "v9",
        "x": 4,
        "y": 2,
        "length": 3,
        "orientation": "h",
        "dir": "right",
        "color": "#4c8076",
        "style": "bus"
      },
      {
        "id": "v10",
        "x": 7,
        "y": 2,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#bf6c5a",
        "style": "sedan"
      }
    ]
  },
  {
    "id": 31,
    "name": "Sunset Plaza",
    "difficulty": "Hard",
    "cols": 7,
    "rows": 7,
    "exits": [
      {
        "dir": "left",
        "index": 1
      },
      {
        "dir": "up",
        "index": 3
      },
      {
        "dir": "down",
        "index": 1
      },
      {
        "dir": "up",
        "index": 5
      },
      {
        "dir": "right",
        "index": 3
      },
      {
        "dir": "right",
        "index": 5
      },
      {
        "dir": "up",
        "index": 6
      },
      {
        "dir": "up",
        "index": 2
      }
    ],
    "par": 5,
    "vehicles": [
      {
        "id": "hero",
        "x": 5,
        "y": 1,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#e04632",
        "accentColor": "#f8f5ec",
        "style": "hero",
        "isTarget": true
      },
      {
        "id": "v1",
        "x": 3,
        "y": 0,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#cf9a36",
        "style": "van"
      },
      {
        "id": "v2",
        "x": 1,
        "y": 0,
        "length": 3,
        "orientation": "v",
        "dir": "down",
        "color": "#6c5a74",
        "style": "bus"
      },
      {
        "id": "v3",
        "x": 5,
        "y": 4,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#dedad0",
        "style": "sedan"
      },
      {
        "id": "v4",
        "x": 2,
        "y": 4,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#555e68",
        "style": "suv"
      },
      {
        "id": "v5",
        "x": 0,
        "y": 3,
        "length": 3,
        "orientation": "h",
        "dir": "right",
        "color": "#6e7c6d",
        "style": "bus"
      },
      {
        "id": "v6",
        "x": 1,
        "y": 5,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#e5b132",
        "style": "taxi"
      },
      {
        "id": "v7",
        "x": 6,
        "y": 2,
        "length": 3,
        "orientation": "v",
        "dir": "up",
        "color": "#bf6c5a",
        "style": "bus"
      },
      {
        "id": "v8",
        "x": 2,
        "y": 0,
        "length": 3,
        "orientation": "v",
        "dir": "up",
        "color": "#3f5975",
        "style": "bus"
      },
      {
        "id": "v9",
        "x": 4,
        "y": 0,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#4f7390",
        "style": "sedan"
      }
    ]
  },
  {
    "id": 32,
    "name": "Vault Pass",
    "difficulty": "Hard",
    "cols": 7,
    "rows": 8,
    "exits": [
      {
        "dir": "left",
        "index": 4
      },
      {
        "dir": "down",
        "index": 3
      },
      {
        "dir": "up",
        "index": 1
      },
      {
        "dir": "right",
        "index": 2
      },
      {
        "dir": "right",
        "index": 6
      },
      {
        "dir": "up",
        "index": 3
      },
      {
        "dir": "up",
        "index": 4
      }
    ],
    "par": 9,
    "vehicles": [
      {
        "id": "hero",
        "x": 5,
        "y": 4,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#e04632",
        "accentColor": "#f8f5ec",
        "style": "hero",
        "isTarget": true
      },
      {
        "id": "v1",
        "x": 3,
        "y": 3,
        "length": 3,
        "orientation": "v",
        "dir": "down",
        "color": "#6c5a74",
        "style": "bus"
      },
      {
        "id": "v2",
        "x": 1,
        "y": 3,
        "length": 3,
        "orientation": "v",
        "dir": "up",
        "color": "#dedad0",
        "style": "bus"
      },
      {
        "id": "v3",
        "x": 4,
        "y": 2,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#555e68",
        "style": "suv"
      },
      {
        "id": "v4",
        "x": 6,
        "y": 1,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#6e7c6d",
        "style": "van"
      },
      {
        "id": "v5",
        "x": 5,
        "y": 0,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#e5b132",
        "style": "taxi"
      },
      {
        "id": "v6",
        "x": 1,
        "y": 6,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#bf6c5a",
        "style": "coupe"
      },
      {
        "id": "v7",
        "x": 3,
        "y": 0,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#3f5975",
        "style": "suv"
      },
      {
        "id": "v8",
        "x": 5,
        "y": 7,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#4f7390",
        "style": "coupe"
      },
      {
        "id": "v9",
        "x": 1,
        "y": 2,
        "length": 3,
        "orientation": "h",
        "dir": "right",
        "color": "#4c8076",
        "style": "bus"
      },
      {
        "id": "v10",
        "x": 4,
        "y": 0,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#cf9a36",
        "style": "van"
      },
      {
        "id": "v11",
        "x": 2,
        "y": 4,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#6c5a74",
        "style": "sedan"
      }
    ]
  },
  {
    "id": 33,
    "name": "Bayside Bay",
    "difficulty": "Hard",
    "cols": 8,
    "rows": 8,
    "exits": [
      {
        "dir": "up",
        "index": 4
      },
      {
        "dir": "left",
        "index": 4
      },
      {
        "dir": "right",
        "index": 2
      },
      {
        "dir": "right",
        "index": 0
      },
      {
        "dir": "up",
        "index": 6
      }
    ],
    "par": 4,
    "vehicles": [
      {
        "id": "hero",
        "x": 4,
        "y": 6,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#e04632",
        "accentColor": "#f8f5ec",
        "style": "hero",
        "isTarget": true
      },
      {
        "id": "v1",
        "x": 4,
        "y": 4,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#dedad0",
        "style": "van"
      },
      {
        "id": "v2",
        "x": 3,
        "y": 2,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#555e68",
        "style": "suv"
      },
      {
        "id": "v3",
        "x": 3,
        "y": 0,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#6e7c6d",
        "style": "van"
      },
      {
        "id": "v4",
        "x": 2,
        "y": 7,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#e5b132",
        "style": "taxi"
      },
      {
        "id": "v5",
        "x": 2,
        "y": 0,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#bf6c5a",
        "style": "sedan"
      },
      {
        "id": "v6",
        "x": 0,
        "y": 0,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#3f5975",
        "style": "sedan"
      },
      {
        "id": "v7",
        "x": 0,
        "y": 2,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#4f7390",
        "style": "coupe"
      },
      {
        "id": "v8",
        "x": 6,
        "y": 3,
        "length": 3,
        "orientation": "v",
        "dir": "up",
        "color": "#4c8076",
        "style": "bus"
      }
    ]
  },
  {
    "id": 34,
    "name": "North Core",
    "difficulty": "Hard",
    "cols": 7,
    "rows": 7,
    "exits": [
      {
        "dir": "left",
        "index": 5
      },
      {
        "dir": "up",
        "index": 3
      },
      {
        "dir": "up",
        "index": 1
      },
      {
        "dir": "left",
        "index": 3
      },
      {
        "dir": "up",
        "index": 6
      },
      {
        "dir": "left",
        "index": 6
      },
      {
        "dir": "left",
        "index": 1
      },
      {
        "dir": "right",
        "index": 2
      },
      {
        "dir": "left",
        "index": 0
      },
      {
        "dir": "up",
        "index": 4
      }
    ],
    "par": 5,
    "vehicles": [
      {
        "id": "hero",
        "x": 5,
        "y": 5,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#e04632",
        "accentColor": "#f8f5ec",
        "style": "hero",
        "isTarget": true
      },
      {
        "id": "v1",
        "x": 3,
        "y": 4,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#555e68",
        "style": "coupe"
      },
      {
        "id": "v2",
        "x": 1,
        "y": 4,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#6e7c6d",
        "style": "suv"
      },
      {
        "id": "v3",
        "x": 1,
        "y": 3,
        "length": 3,
        "orientation": "h",
        "dir": "left",
        "color": "#e5b132",
        "style": "bus"
      },
      {
        "id": "v4",
        "x": 6,
        "y": 2,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#bf6c5a",
        "style": "sedan"
      },
      {
        "id": "v5",
        "x": 4,
        "y": 1,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#4f7390",
        "style": "sedan"
      },
      {
        "id": "v6",
        "x": 1,
        "y": 1,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#4c8076",
        "style": "suv"
      },
      {
        "id": "v7",
        "x": 1,
        "y": 2,
        "length": 3,
        "orientation": "h",
        "dir": "left",
        "color": "#cf9a36",
        "style": "bus"
      },
      {
        "id": "v8",
        "x": 5,
        "y": 0,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#6c5a74",
        "style": "coupe"
      },
      {
        "id": "v9",
        "x": 4,
        "y": 6,
        "length": 3,
        "orientation": "h",
        "dir": "left",
        "color": "#3f5975",
        "style": "bus"
      },
      {
        "id": "v10",
        "x": 4,
        "y": 4,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#3f5975",
        "style": "sedan"
      }
    ]
  },
  {
    "id": 35,
    "name": "Harbor Ramp",
    "difficulty": "Hard",
    "cols": 7,
    "rows": 7,
    "exits": [
      {
        "dir": "up",
        "index": 1
      },
      {
        "dir": "left",
        "index": 3
      },
      {
        "dir": "left",
        "index": 1
      },
      {
        "dir": "up",
        "index": 6
      },
      {
        "dir": "up",
        "index": 5
      },
      {
        "dir": "left",
        "index": 5
      },
      {
        "dir": "up",
        "index": 4
      },
      {
        "dir": "right",
        "index": 0
      },
      {
        "dir": "right",
        "index": 2
      },
      {
        "dir": "up",
        "index": 3
      }
    ],
    "par": 5,
    "vehicles": [
      {
        "id": "hero",
        "x": 1,
        "y": 5,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#e04632",
        "accentColor": "#f8f5ec",
        "style": "hero",
        "isTarget": true
      },
      {
        "id": "v1",
        "x": 1,
        "y": 1,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#e5b132",
        "style": "taxi"
      },
      {
        "id": "v2",
        "x": 5,
        "y": 3,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#3f5975",
        "style": "sedan"
      },
      {
        "id": "v3",
        "x": 3,
        "y": 5,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#4f7390",
        "style": "sedan"
      },
      {
        "id": "v4",
        "x": 4,
        "y": 1,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#4c8076",
        "style": "suv"
      },
      {
        "id": "v5",
        "x": 5,
        "y": 0,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#cf9a36",
        "style": "sedan"
      },
      {
        "id": "v6",
        "x": 1,
        "y": 3,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#6e7c6d",
        "style": "suv"
      },
      {
        "id": "v7",
        "x": 1,
        "y": 2,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#4c8076",
        "style": "suv"
      },
      {
        "id": "v8",
        "x": 6,
        "y": 3,
        "length": 3,
        "orientation": "v",
        "dir": "up",
        "color": "#bf6c5a",
        "style": "bus"
      },
      {
        "id": "v9",
        "x": 3,
        "y": 1,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#6c5a74",
        "style": "coupe"
      }
    ]
  },
  {
    "id": 36,
    "name": "Terminal Gate",
    "difficulty": "Hard",
    "cols": 7,
    "rows": 7,
    "exits": [
      {
        "dir": "left",
        "index": 3
      },
      {
        "dir": "down",
        "index": 3
      },
      {
        "dir": "down",
        "index": 1
      },
      {
        "dir": "down",
        "index": 5
      },
      {
        "dir": "down",
        "index": 2
      },
      {
        "dir": "left",
        "index": 5
      }
    ],
    "par": 7,
    "vehicles": [
      {
        "id": "hero",
        "x": 5,
        "y": 3,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#e04632",
        "accentColor": "#f8f5ec",
        "style": "hero",
        "isTarget": true
      },
      {
        "id": "v1",
        "x": 3,
        "y": 3,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#e5b132",
        "style": "taxi"
      },
      {
        "id": "v2",
        "x": 1,
        "y": 2,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#bf6c5a",
        "style": "sedan"
      },
      {
        "id": "v3",
        "x": 5,
        "y": 4,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#3f5975",
        "style": "suv"
      },
      {
        "id": "v4",
        "x": 2,
        "y": 0,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#4f7390",
        "style": "sedan"
      },
      {
        "id": "v5",
        "x": 4,
        "y": 0,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#4c8076",
        "style": "sedan"
      },
      {
        "id": "v6",
        "x": 2,
        "y": 5,
        "length": 3,
        "orientation": "h",
        "dir": "left",
        "color": "#cf9a36",
        "style": "bus"
      },
      {
        "id": "v7",
        "x": 3,
        "y": 6,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#6c5a74",
        "style": "sedan"
      },
      {
        "id": "v8",
        "x": 0,
        "y": 5,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#cf9a36",
        "style": "sedan"
      },
      {
        "id": "v9",
        "x": 2,
        "y": 3,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#6c5a74",
        "style": "coupe"
      },
      {
        "id": "v10",
        "x": 4,
        "y": 3,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#555e68",
        "style": "suv"
      }
    ]
  },
  {
    "id": 37,
    "name": "Courtyard Hub",
    "difficulty": "Hard",
    "cols": 7,
    "rows": 7,
    "exits": [
      {
        "dir": "right",
        "index": 4
      },
      {
        "dir": "down",
        "index": 3
      },
      {
        "dir": "down",
        "index": 5
      },
      {
        "dir": "right",
        "index": 1
      },
      {
        "dir": "up",
        "index": 4
      },
      {
        "dir": "left",
        "index": 1
      },
      {
        "dir": "down",
        "index": 0
      },
      {
        "dir": "right",
        "index": 2
      },
      {
        "dir": "up",
        "index": 2
      },
      {
        "dir": "left",
        "index": 3
      }
    ],
    "par": 8,
    "vehicles": [
      {
        "id": "hero",
        "x": 0,
        "y": 4,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#e04632",
        "accentColor": "#f8f5ec",
        "style": "hero",
        "isTarget": true
      },
      {
        "id": "v1",
        "x": 3,
        "y": 4,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#bf6c5a",
        "style": "sedan"
      },
      {
        "id": "v2",
        "x": 5,
        "y": 4,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#3f5975",
        "style": "suv"
      },
      {
        "id": "v3",
        "x": 1,
        "y": 1,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#4f7390",
        "style": "coupe"
      },
      {
        "id": "v4",
        "x": 4,
        "y": 3,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#4c8076",
        "style": "suv"
      },
      {
        "id": "v5",
        "x": 3,
        "y": 0,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#cf9a36",
        "style": "sedan"
      },
      {
        "id": "v6",
        "x": 4,
        "y": 1,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#6c5a74",
        "style": "sedan"
      },
      {
        "id": "v7",
        "x": 0,
        "y": 0,
        "length": 3,
        "orientation": "v",
        "dir": "down",
        "color": "#dedad0",
        "style": "bus"
      },
      {
        "id": "v8",
        "x": 0,
        "y": 5,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#555e68",
        "style": "coupe"
      },
      {
        "id": "v9",
        "x": 2,
        "y": 4,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#dedad0",
        "style": "van"
      },
      {
        "id": "v10",
        "x": 2,
        "y": 3,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#555e68",
        "style": "suv"
      },
      {
        "id": "v11",
        "x": 4,
        "y": 2,
        "length": 3,
        "orientation": "h",
        "dir": "right",
        "color": "#4c8076",
        "style": "bus"
      },
      {
        "id": "v12",
        "x": 0,
        "y": 3,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#6e7c6d",
        "style": "van"
      }
    ]
  },
  {
    "id": 38,
    "name": "Express Jam",
    "difficulty": "Hard",
    "cols": 7,
    "rows": 7,
    "exits": [
      {
        "dir": "down",
        "index": 1
      },
      {
        "dir": "left",
        "index": 3
      },
      {
        "dir": "left",
        "index": 5
      },
      {
        "dir": "down",
        "index": 0
      },
      {
        "dir": "up",
        "index": 4
      },
      {
        "dir": "left",
        "index": 0
      },
      {
        "dir": "right",
        "index": 1
      },
      {
        "dir": "up",
        "index": 3
      },
      {
        "dir": "up",
        "index": 2
      }
    ],
    "par": 7,
    "vehicles": [
      {
        "id": "hero",
        "x": 1,
        "y": 0,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#e04632",
        "accentColor": "#f8f5ec",
        "style": "hero",
        "isTarget": true
      },
      {
        "id": "v1",
        "x": 1,
        "y": 3,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#3f5975",
        "style": "suv"
      },
      {
        "id": "v2",
        "x": 0,
        "y": 5,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#4f7390",
        "style": "coupe"
      },
      {
        "id": "v3",
        "x": 0,
        "y": 0,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#4c8076",
        "style": "suv"
      },
      {
        "id": "v4",
        "x": 2,
        "y": 0,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#6c5a74",
        "style": "sedan"
      },
      {
        "id": "v5",
        "x": 0,
        "y": 4,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#dedad0",
        "style": "van"
      },
      {
        "id": "v6",
        "x": 6,
        "y": 1,
        "length": 3,
        "orientation": "v",
        "dir": "up",
        "color": "#555e68",
        "style": "bus"
      },
      {
        "id": "v7",
        "x": 3,
        "y": 4,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#6c5a74",
        "style": "sedan"
      },
      {
        "id": "v8",
        "x": 2,
        "y": 1,
        "length": 3,
        "orientation": "h",
        "dir": "right",
        "color": "#6e7c6d",
        "style": "bus"
      },
      {
        "id": "v9",
        "x": 4,
        "y": 2,
        "length": 3,
        "orientation": "v",
        "dir": "up",
        "color": "#cf9a36",
        "style": "bus"
      },
      {
        "id": "v10",
        "x": 2,
        "y": 4,
        "length": 3,
        "orientation": "v",
        "dir": "up",
        "color": "#6e7c6d",
        "style": "bus"
      }
    ]
  },
  {
    "id": 39,
    "name": "District Ring",
    "difficulty": "Hard",
    "cols": 7,
    "rows": 8,
    "exits": [
      {
        "dir": "right",
        "index": 5
      },
      {
        "dir": "up",
        "index": 3
      },
      {
        "dir": "up",
        "index": 5
      },
      {
        "dir": "left",
        "index": 3
      },
      {
        "dir": "down",
        "index": 6
      },
      {
        "dir": "right",
        "index": 4
      },
      {
        "dir": "down",
        "index": 5
      },
      {
        "dir": "left",
        "index": 1
      },
      {
        "dir": "up",
        "index": 6
      },
      {
        "dir": "up",
        "index": 2
      }
    ],
    "par": 9,
    "vehicles": [
      {
        "id": "hero",
        "x": 0,
        "y": 5,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#e04632",
        "accentColor": "#f8f5ec",
        "style": "hero",
        "isTarget": true
      },
      {
        "id": "v1",
        "x": 3,
        "y": 4,
        "length": 3,
        "orientation": "v",
        "dir": "up",
        "color": "#4f7390",
        "style": "bus"
      },
      {
        "id": "v2",
        "x": 5,
        "y": 5,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#4c8076",
        "style": "suv"
      },
      {
        "id": "v3",
        "x": 6,
        "y": 0,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#6c5a74",
        "style": "coupe"
      },
      {
        "id": "v4",
        "x": 4,
        "y": 4,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#dedad0",
        "style": "van"
      },
      {
        "id": "v5",
        "x": 5,
        "y": 1,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#555e68",
        "style": "coupe"
      },
      {
        "id": "v6",
        "x": 3,
        "y": 1,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#6e7c6d",
        "style": "suv"
      },
      {
        "id": "v7",
        "x": 6,
        "y": 2,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#e5b132",
        "style": "taxi"
      },
      {
        "id": "v8",
        "x": 6,
        "y": 5,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#4c8076",
        "style": "suv"
      },
      {
        "id": "v9",
        "x": 2,
        "y": 2,
        "length": 3,
        "orientation": "h",
        "dir": "left",
        "color": "#cf9a36",
        "style": "bus"
      },
      {
        "id": "v10",
        "x": 0,
        "y": 3,
        "length": 3,
        "orientation": "h",
        "dir": "left",
        "color": "#cf9a36",
        "style": "bus"
      },
      {
        "id": "v11",
        "x": 2,
        "y": 5,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#e5b132",
        "style": "taxi"
      }
    ]
  },
  {
    "id": 40,
    "name": "Southside Cross",
    "difficulty": "Hard",
    "cols": 7,
    "rows": 7,
    "exits": [
      {
        "dir": "right",
        "index": 2
      },
      {
        "dir": "up",
        "index": 3
      },
      {
        "dir": "up",
        "index": 5
      },
      {
        "dir": "up",
        "index": 0
      },
      {
        "dir": "left",
        "index": 1
      },
      {
        "dir": "left",
        "index": 3
      },
      {
        "dir": "up",
        "index": 6
      },
      {
        "dir": "down",
        "index": 5
      },
      {
        "dir": "up",
        "index": 2
      },
      {
        "dir": "up",
        "index": 4
      }
    ],
    "par": 5,
    "vehicles": [
      {
        "id": "hero",
        "x": 0,
        "y": 2,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#e04632",
        "accentColor": "#f8f5ec",
        "style": "hero",
        "isTarget": true
      },
      {
        "id": "v1",
        "x": 3,
        "y": 2,
        "length": 3,
        "orientation": "v",
        "dir": "up",
        "color": "#4c8076",
        "style": "bus"
      },
      {
        "id": "v2",
        "x": 5,
        "y": 1,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#cf9a36",
        "style": "sedan"
      },
      {
        "id": "v3",
        "x": 0,
        "y": 5,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#6c5a74",
        "style": "sedan"
      },
      {
        "id": "v4",
        "x": 5,
        "y": 5,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#dedad0",
        "style": "sedan"
      },
      {
        "id": "v5",
        "x": 0,
        "y": 1,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#555e68",
        "style": "suv"
      },
      {
        "id": "v6",
        "x": 1,
        "y": 3,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#6e7c6d",
        "style": "van"
      },
      {
        "id": "v7",
        "x": 2,
        "y": 5,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#e5b132",
        "style": "taxi"
      },
      {
        "id": "v8",
        "x": 6,
        "y": 3,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#bf6c5a",
        "style": "sedan"
      },
      {
        "id": "v9",
        "x": 2,
        "y": 1,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#cf9a36",
        "style": "sedan"
      },
      {
        "id": "v10",
        "x": 4,
        "y": 2,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#6c5a74",
        "style": "sedan"
      }
    ]
  },
  {
    "id": 41,
    "name": "Civic Lock",
    "difficulty": "Hard",
    "cols": 8,
    "rows": 7,
    "exits": [
      {
        "dir": "down",
        "index": 4
      },
      {
        "dir": "right",
        "index": 3
      },
      {
        "dir": "right",
        "index": 5
      },
      {
        "dir": "left",
        "index": 0
      },
      {
        "dir": "left",
        "index": 6
      },
      {
        "dir": "up",
        "index": 2
      },
      {
        "dir": "right",
        "index": 4
      },
      {
        "dir": "down",
        "index": 7
      }
    ],
    "par": 7,
    "vehicles": [
      {
        "id": "hero",
        "x": 4,
        "y": 0,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#e04632",
        "accentColor": "#f8f5ec",
        "style": "hero",
        "isTarget": true
      },
      {
        "id": "v1",
        "x": 3,
        "y": 3,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#cf9a36",
        "style": "sedan"
      },
      {
        "id": "v2",
        "x": 3,
        "y": 5,
        "length": 3,
        "orientation": "h",
        "dir": "right",
        "color": "#6c5a74",
        "style": "bus"
      },
      {
        "id": "v3",
        "x": 0,
        "y": 0,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#dedad0",
        "style": "sedan"
      },
      {
        "id": "v4",
        "x": 2,
        "y": 0,
        "length": 3,
        "orientation": "v",
        "dir": "up",
        "color": "#6e7c6d",
        "style": "bus"
      },
      {
        "id": "v5",
        "x": 5,
        "y": 4,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#e5b132",
        "style": "taxi"
      },
      {
        "id": "v6",
        "x": 7,
        "y": 3,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#bf6c5a",
        "style": "coupe"
      },
      {
        "id": "v7",
        "x": 0,
        "y": 6,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#555e68",
        "style": "coupe"
      },
      {
        "id": "v8",
        "x": 3,
        "y": 4,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#cf9a36",
        "style": "sedan"
      },
      {
        "id": "v9",
        "x": 5,
        "y": 3,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#6c5a74",
        "style": "sedan"
      }
    ]
  },
  {
    "id": 42,
    "name": "Depot Lot",
    "difficulty": "Hard",
    "cols": 7,
    "rows": 7,
    "exits": [
      {
        "dir": "down",
        "index": 4
      },
      {
        "dir": "left",
        "index": 3
      },
      {
        "dir": "left",
        "index": 5
      },
      {
        "dir": "up",
        "index": 3
      },
      {
        "dir": "left",
        "index": 4
      },
      {
        "dir": "up",
        "index": 0
      },
      {
        "dir": "right",
        "index": 2
      },
      {
        "dir": "down",
        "index": 3
      }
    ],
    "par": 6,
    "vehicles": [
      {
        "id": "hero",
        "x": 4,
        "y": 0,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#e04632",
        "accentColor": "#f8f5ec",
        "style": "hero",
        "isTarget": true
      },
      {
        "id": "v1",
        "x": 4,
        "y": 3,
        "length": 3,
        "orientation": "h",
        "dir": "left",
        "color": "#6c5a74",
        "style": "bus"
      },
      {
        "id": "v2",
        "x": 4,
        "y": 5,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#dedad0",
        "style": "van"
      },
      {
        "id": "v3",
        "x": 3,
        "y": 3,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#555e68",
        "style": "coupe"
      },
      {
        "id": "v4",
        "x": 5,
        "y": 4,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#6e7c6d",
        "style": "suv"
      },
      {
        "id": "v5",
        "x": 0,
        "y": 3,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#e5b132",
        "style": "taxi"
      },
      {
        "id": "v6",
        "x": 0,
        "y": 0,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#bf6c5a",
        "style": "coupe"
      },
      {
        "id": "v7",
        "x": 0,
        "y": 2,
        "length": 3,
        "orientation": "h",
        "dir": "right",
        "color": "#3f5975",
        "style": "bus"
      },
      {
        "id": "v8",
        "x": 1,
        "y": 4,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#4f7390",
        "style": "coupe"
      },
      {
        "id": "v9",
        "x": 3,
        "y": 5,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#4c8076",
        "style": "suv"
      },
      {
        "id": "v10",
        "x": 4,
        "y": 2,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#6c5a74",
        "style": "coupe"
      }
    ]
  },
  {
    "id": 43,
    "name": "Foundry Turn",
    "difficulty": "Hard",
    "cols": 8,
    "rows": 7,
    "exits": [
      {
        "dir": "down",
        "index": 3
      },
      {
        "dir": "left",
        "index": 3
      },
      {
        "dir": "right",
        "index": 5
      },
      {
        "dir": "right",
        "index": 1
      },
      {
        "dir": "right",
        "index": 4
      },
      {
        "dir": "right",
        "index": 0
      },
      {
        "dir": "left",
        "index": 1
      },
      {
        "dir": "left",
        "index": 4
      }
    ],
    "par": 8,
    "vehicles": [
      {
        "id": "hero",
        "x": 3,
        "y": 0,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#e04632",
        "accentColor": "#f8f5ec",
        "style": "hero",
        "isTarget": true
      },
      {
        "id": "v1",
        "x": 2,
        "y": 3,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#dedad0",
        "style": "van"
      },
      {
        "id": "v2",
        "x": 1,
        "y": 5,
        "length": 3,
        "orientation": "h",
        "dir": "right",
        "color": "#555e68",
        "style": "bus"
      },
      {
        "id": "v3",
        "x": 0,
        "y": 1,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#6e7c6d",
        "style": "suv"
      },
      {
        "id": "v4",
        "x": 0,
        "y": 4,
        "length": 3,
        "orientation": "h",
        "dir": "left",
        "color": "#e5b132",
        "style": "bus"
      },
      {
        "id": "v5",
        "x": 5,
        "y": 2,
        "length": 3,
        "orientation": "v",
        "dir": "up",
        "color": "#bf6c5a",
        "style": "bus"
      },
      {
        "id": "v6",
        "x": 4,
        "y": 0,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#3f5975",
        "style": "sedan"
      },
      {
        "id": "v7",
        "x": 5,
        "y": 1,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#4f7390",
        "style": "sedan"
      },
      {
        "id": "v8",
        "x": 3,
        "y": 4,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#cf9a36",
        "style": "van"
      },
      {
        "id": "v9",
        "x": 4,
        "y": 1,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#6e7c6d",
        "style": "suv"
      }
    ]
  },
  {
    "id": 44,
    "name": "Signal Lane",
    "difficulty": "Hard",
    "cols": 7,
    "rows": 8,
    "exits": [
      {
        "dir": "left",
        "index": 3
      },
      {
        "dir": "up",
        "index": 3
      },
      {
        "dir": "down",
        "index": 1
      },
      {
        "dir": "up",
        "index": 4
      },
      {
        "dir": "right",
        "index": 1
      },
      {
        "dir": "left",
        "index": 0
      },
      {
        "dir": "right",
        "index": 0
      },
      {
        "dir": "down",
        "index": 0
      },
      {
        "dir": "left",
        "index": 1
      }
    ],
    "par": 6,
    "vehicles": [
      {
        "id": "hero",
        "x": 5,
        "y": 3,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#e04632",
        "accentColor": "#f8f5ec",
        "style": "hero",
        "isTarget": true
      },
      {
        "id": "v1",
        "x": 3,
        "y": 2,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#555e68",
        "style": "suv"
      },
      {
        "id": "v2",
        "x": 1,
        "y": 3,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#6e7c6d",
        "style": "suv"
      },
      {
        "id": "v3",
        "x": 4,
        "y": 5,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#e5b132",
        "style": "taxi"
      },
      {
        "id": "v4",
        "x": 0,
        "y": 1,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#bf6c5a",
        "style": "sedan"
      },
      {
        "id": "v5",
        "x": 5,
        "y": 0,
        "length": 3,
        "orientation": "v",
        "dir": "down",
        "color": "#3f5975",
        "style": "bus"
      },
      {
        "id": "v6",
        "x": 2,
        "y": 0,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#4f7390",
        "style": "coupe"
      },
      {
        "id": "v7",
        "x": 3,
        "y": 7,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#4c8076",
        "style": "sedan"
      },
      {
        "id": "v8",
        "x": 0,
        "y": 3,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#4c8076",
        "style": "suv"
      },
      {
        "id": "v9",
        "x": 4,
        "y": 3,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#3f5975",
        "style": "sedan"
      }
    ]
  },
  {
    "id": 45,
    "name": "Junction Rush",
    "difficulty": "Hard",
    "cols": 7,
    "rows": 8,
    "exits": [
      {
        "dir": "left",
        "index": 6
      },
      {
        "dir": "up",
        "index": 3
      },
      {
        "dir": "up",
        "index": 1
      },
      {
        "dir": "left",
        "index": 3
      },
      {
        "dir": "up",
        "index": 0
      },
      {
        "dir": "right",
        "index": 2
      },
      {
        "dir": "up",
        "index": 2
      },
      {
        "dir": "left",
        "index": 0
      },
      {
        "dir": "down",
        "index": 2
      }
    ],
    "par": 5,
    "vehicles": [
      {
        "id": "hero",
        "x": 5,
        "y": 6,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#e04632",
        "accentColor": "#f8f5ec",
        "style": "hero",
        "isTarget": true
      },
      {
        "id": "v1",
        "x": 3,
        "y": 4,
        "length": 3,
        "orientation": "v",
        "dir": "up",
        "color": "#6e7c6d",
        "style": "bus"
      },
      {
        "id": "v2",
        "x": 1,
        "y": 6,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#e5b132",
        "style": "taxi"
      },
      {
        "id": "v3",
        "x": 6,
        "y": 0,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#bf6c5a",
        "style": "coupe"
      },
      {
        "id": "v4",
        "x": 2,
        "y": 3,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#3f5975",
        "style": "suv"
      },
      {
        "id": "v5",
        "x": 0,
        "y": 1,
        "length": 3,
        "orientation": "v",
        "dir": "up",
        "color": "#4f7390",
        "style": "bus"
      },
      {
        "id": "v6",
        "x": 5,
        "y": 2,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#4c8076",
        "style": "suv"
      },
      {
        "id": "v7",
        "x": 2,
        "y": 1,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#cf9a36",
        "style": "sedan"
      },
      {
        "id": "v8",
        "x": 3,
        "y": 0,
        "length": 3,
        "orientation": "h",
        "dir": "left",
        "color": "#6c5a74",
        "style": "bus"
      },
      {
        "id": "v9",
        "x": 2,
        "y": 4,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#dedad0",
        "style": "van"
      },
      {
        "id": "v10",
        "x": 2,
        "y": 6,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#555e68",
        "style": "suv"
      }
    ]
  },
  {
    "id": 46,
    "name": "Westbound Yard",
    "difficulty": "Very Hard",
    "cols": 7,
    "rows": 7,
    "exits": [
      {
        "dir": "right",
        "index": 2
      },
      {
        "dir": "up",
        "index": 3
      },
      {
        "dir": "down",
        "index": 5
      },
      {
        "dir": "right",
        "index": 1
      },
      {
        "dir": "down",
        "index": 4
      },
      {
        "dir": "down",
        "index": 6
      }
    ],
    "par": 6,
    "vehicles": [
      {
        "id": "hero",
        "x": 0,
        "y": 2,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#e04632",
        "accentColor": "#f8f5ec",
        "style": "hero",
        "isTarget": true
      },
      {
        "id": "v1",
        "x": 3,
        "y": 1,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#e5b132",
        "style": "taxi"
      },
      {
        "id": "v2",
        "x": 5,
        "y": 1,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#bf6c5a",
        "style": "coupe"
      },
      {
        "id": "v3",
        "x": 1,
        "y": 1,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#3f5975",
        "style": "suv"
      },
      {
        "id": "v4",
        "x": 2,
        "y": 5,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#4f7390",
        "style": "coupe"
      },
      {
        "id": "v5",
        "x": 5,
        "y": 5,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#4c8076",
        "style": "sedan"
      },
      {
        "id": "v6",
        "x": 1,
        "y": 4,
        "length": 3,
        "orientation": "v",
        "dir": "down",
        "color": "#cf9a36",
        "style": "bus"
      },
      {
        "id": "v7",
        "x": 4,
        "y": 3,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#6c5a74",
        "style": "sedan"
      },
      {
        "id": "v8",
        "x": 6,
        "y": 2,
        "length": 3,
        "orientation": "v",
        "dir": "down",
        "color": "#dedad0",
        "style": "bus"
      },
      {
        "id": "v9",
        "x": 4,
        "y": 1,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#4c8076",
        "style": "sedan"
      }
    ]
  },
  {
    "id": 47,
    "name": "Market Deck",
    "difficulty": "Very Hard",
    "cols": 7,
    "rows": 7,
    "exits": [
      {
        "dir": "down",
        "index": 2
      },
      {
        "dir": "left",
        "index": 3
      },
      {
        "dir": "left",
        "index": 5
      },
      {
        "dir": "left",
        "index": 2
      },
      {
        "dir": "right",
        "index": 6
      },
      {
        "dir": "left",
        "index": 4
      },
      {
        "dir": "left",
        "index": 6
      },
      {
        "dir": "right",
        "index": 2
      },
      {
        "dir": "right",
        "index": 4
      },
      {
        "dir": "right",
        "index": 3
      }
    ],
    "par": 6,
    "vehicles": [
      {
        "id": "hero",
        "x": 2,
        "y": 0,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#e04632",
        "accentColor": "#f8f5ec",
        "style": "hero",
        "isTarget": true
      },
      {
        "id": "v1",
        "x": 1,
        "y": 3,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#bf6c5a",
        "style": "sedan"
      },
      {
        "id": "v2",
        "x": 1,
        "y": 5,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#3f5975",
        "style": "suv"
      },
      {
        "id": "v3",
        "x": 3,
        "y": 2,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#4f7390",
        "style": "sedan"
      },
      {
        "id": "v4",
        "x": 3,
        "y": 6,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#4c8076",
        "style": "sedan"
      },
      {
        "id": "v5",
        "x": 0,
        "y": 1,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#cf9a36",
        "style": "sedan"
      },
      {
        "id": "v6",
        "x": 5,
        "y": 4,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#6c5a74",
        "style": "coupe"
      },
      {
        "id": "v7",
        "x": 1,
        "y": 6,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#dedad0",
        "style": "van"
      },
      {
        "id": "v8",
        "x": 5,
        "y": 2,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#555e68",
        "style": "suv"
      },
      {
        "id": "v9",
        "x": 0,
        "y": 2,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#6e7c6d",
        "style": "van"
      },
      {
        "id": "v10",
        "x": 2,
        "y": 4,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#4c8076",
        "style": "suv"
      },
      {
        "id": "v11",
        "x": 5,
        "y": 6,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#6c5a74",
        "style": "sedan"
      },
      {
        "id": "v12",
        "x": 3,
        "y": 3,
        "length": 3,
        "orientation": "h",
        "dir": "right",
        "color": "#e5b132",
        "style": "bus"
      }
    ]
  },
  {
    "id": 48,
    "name": "Avenue Row",
    "difficulty": "Very Hard",
    "cols": 7,
    "rows": 8,
    "exits": [
      {
        "dir": "left",
        "index": 5
      },
      {
        "dir": "up",
        "index": 3
      },
      {
        "dir": "down",
        "index": 1
      },
      {
        "dir": "down",
        "index": 5
      },
      {
        "dir": "left",
        "index": 3
      },
      {
        "dir": "up",
        "index": 4
      },
      {
        "dir": "down",
        "index": 2
      }
    ],
    "par": 6,
    "vehicles": [
      {
        "id": "hero",
        "x": 5,
        "y": 5,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#e04632",
        "accentColor": "#f8f5ec",
        "style": "hero",
        "isTarget": true
      },
      {
        "id": "v1",
        "x": 3,
        "y": 5,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#3f5975",
        "style": "suv"
      },
      {
        "id": "v2",
        "x": 1,
        "y": 3,
        "length": 3,
        "orientation": "v",
        "dir": "down",
        "color": "#4f7390",
        "style": "bus"
      },
      {
        "id": "v3",
        "x": 5,
        "y": 6,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#4c8076",
        "style": "sedan"
      },
      {
        "id": "v4",
        "x": 1,
        "y": 6,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#cf9a36",
        "style": "sedan"
      },
      {
        "id": "v5",
        "x": 5,
        "y": 0,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#6c5a74",
        "style": "sedan"
      },
      {
        "id": "v6",
        "x": 5,
        "y": 3,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#dedad0",
        "style": "sedan"
      },
      {
        "id": "v7",
        "x": 3,
        "y": 0,
        "length": 3,
        "orientation": "v",
        "dir": "up",
        "color": "#555e68",
        "style": "bus"
      },
      {
        "id": "v8",
        "x": 4,
        "y": 3,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#6e7c6d",
        "style": "van"
      },
      {
        "id": "v9",
        "x": 2,
        "y": 3,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#e5b132",
        "style": "taxi"
      },
      {
        "id": "v10",
        "x": 2,
        "y": 5,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#4c8076",
        "style": "suv"
      }
    ]
  },
  {
    "id": 49,
    "name": "Grand Block",
    "difficulty": "Very Hard",
    "cols": 8,
    "rows": 7,
    "exits": [
      {
        "dir": "up",
        "index": 6
      },
      {
        "dir": "right",
        "index": 3
      },
      {
        "dir": "right",
        "index": 1
      },
      {
        "dir": "left",
        "index": 0
      },
      {
        "dir": "up",
        "index": 1
      },
      {
        "dir": "right",
        "index": 6
      },
      {
        "dir": "right",
        "index": 2
      },
      {
        "dir": "right",
        "index": 4
      },
      {
        "dir": "up",
        "index": 0
      }
    ],
    "par": 5,
    "vehicles": [
      {
        "id": "hero",
        "x": 6,
        "y": 5,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#e04632",
        "accentColor": "#f8f5ec",
        "style": "hero",
        "isTarget": true
      },
      {
        "id": "v1",
        "x": 5,
        "y": 3,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#4f7390",
        "style": "sedan"
      },
      {
        "id": "v2",
        "x": 6,
        "y": 1,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#4c8076",
        "style": "sedan"
      },
      {
        "id": "v3",
        "x": 1,
        "y": 0,
        "length": 3,
        "orientation": "h",
        "dir": "left",
        "color": "#cf9a36",
        "style": "bus"
      },
      {
        "id": "v4",
        "x": 2,
        "y": 6,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#dedad0",
        "style": "sedan"
      },
      {
        "id": "v5",
        "x": 5,
        "y": 0,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#6e7c6d",
        "style": "suv"
      },
      {
        "id": "v6",
        "x": 3,
        "y": 4,
        "length": 3,
        "orientation": "h",
        "dir": "right",
        "color": "#e5b132",
        "style": "bus"
      },
      {
        "id": "v7",
        "x": 0,
        "y": 5,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#bf6c5a",
        "style": "coupe"
      },
      {
        "id": "v8",
        "x": 2,
        "y": 2,
        "length": 3,
        "orientation": "h",
        "dir": "right",
        "color": "#555e68",
        "style": "bus"
      },
      {
        "id": "v9",
        "x": 1,
        "y": 2,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#6c5a74",
        "style": "coupe"
      },
      {
        "id": "v10",
        "x": 6,
        "y": 4,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#bf6c5a",
        "style": "coupe"
      }
    ]
  },
  {
    "id": 50,
    "name": "Alley Switch",
    "difficulty": "Very Hard",
    "cols": 7,
    "rows": 7,
    "exits": [
      {
        "dir": "left",
        "index": 1
      },
      {
        "dir": "up",
        "index": 3
      },
      {
        "dir": "up",
        "index": 1
      },
      {
        "dir": "right",
        "index": 5
      },
      {
        "dir": "right",
        "index": 2
      },
      {
        "dir": "up",
        "index": 4
      },
      {
        "dir": "down",
        "index": 2
      }
    ],
    "par": 6,
    "vehicles": [
      {
        "id": "hero",
        "x": 5,
        "y": 1,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#e04632",
        "accentColor": "#f8f5ec",
        "style": "hero",
        "isTarget": true
      },
      {
        "id": "v1",
        "x": 3,
        "y": 0,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#4c8076",
        "style": "suv"
      },
      {
        "id": "v2",
        "x": 1,
        "y": 0,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#cf9a36",
        "style": "sedan"
      },
      {
        "id": "v3",
        "x": 2,
        "y": 3,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#6c5a74",
        "style": "sedan"
      },
      {
        "id": "v4",
        "x": 2,
        "y": 5,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#dedad0",
        "style": "sedan"
      },
      {
        "id": "v5",
        "x": 4,
        "y": 2,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#555e68",
        "style": "suv"
      },
      {
        "id": "v6",
        "x": 1,
        "y": 3,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#6e7c6d",
        "style": "suv"
      },
      {
        "id": "v7",
        "x": 4,
        "y": 0,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#e5b132",
        "style": "taxi"
      },
      {
        "id": "v8",
        "x": 2,
        "y": 0,
        "length": 3,
        "orientation": "v",
        "dir": "down",
        "color": "#4c8076",
        "style": "bus"
      }
    ]
  },
  {
    "id": 51,
    "name": "Morning Plaza",
    "difficulty": "Very Hard",
    "cols": 7,
    "rows": 7,
    "exits": [
      {
        "dir": "down",
        "index": 5
      },
      {
        "dir": "left",
        "index": 3
      },
      {
        "dir": "right",
        "index": 5
      },
      {
        "dir": "left",
        "index": 1
      },
      {
        "dir": "down",
        "index": 6
      },
      {
        "dir": "left",
        "index": 2
      },
      {
        "dir": "up",
        "index": 0
      },
      {
        "dir": "left",
        "index": 4
      },
      {
        "dir": "right",
        "index": 2
      }
    ],
    "par": 5,
    "vehicles": [
      {
        "id": "hero",
        "x": 5,
        "y": 0,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#e04632",
        "accentColor": "#f8f5ec",
        "style": "hero",
        "isTarget": true
      },
      {
        "id": "v1",
        "x": 4,
        "y": 3,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#cf9a36",
        "style": "sedan"
      },
      {
        "id": "v2",
        "x": 4,
        "y": 5,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#6c5a74",
        "style": "sedan"
      },
      {
        "id": "v3",
        "x": 3,
        "y": 1,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#dedad0",
        "style": "sedan"
      },
      {
        "id": "v4",
        "x": 6,
        "y": 3,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#555e68",
        "style": "suv"
      },
      {
        "id": "v5",
        "x": 0,
        "y": 2,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#6e7c6d",
        "style": "van"
      },
      {
        "id": "v6",
        "x": 0,
        "y": 4,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#e5b132",
        "style": "taxi"
      },
      {
        "id": "v7",
        "x": 4,
        "y": 4,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#bf6c5a",
        "style": "sedan"
      },
      {
        "id": "v8",
        "x": 5,
        "y": 2,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#6c5a74",
        "style": "sedan"
      }
    ]
  },
  {
    "id": 52,
    "name": "Central Pass",
    "difficulty": "Very Hard",
    "cols": 7,
    "rows": 8,
    "exits": [
      {
        "dir": "left",
        "index": 1
      },
      {
        "dir": "down",
        "index": 3
      },
      {
        "dir": "down",
        "index": 1
      },
      {
        "dir": "up",
        "index": 5
      },
      {
        "dir": "up",
        "index": 1
      },
      {
        "dir": "up",
        "index": 2
      },
      {
        "dir": "down",
        "index": 4
      },
      {
        "dir": "down",
        "index": 2
      }
    ],
    "par": 8,
    "vehicles": [
      {
        "id": "hero",
        "x": 5,
        "y": 1,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#e04632",
        "accentColor": "#f8f5ec",
        "style": "hero",
        "isTarget": true
      },
      {
        "id": "v1",
        "x": 3,
        "y": 1,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#6c5a74",
        "style": "coupe"
      },
      {
        "id": "v2",
        "x": 1,
        "y": 1,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#dedad0",
        "style": "van"
      },
      {
        "id": "v3",
        "x": 5,
        "y": 3,
        "length": 3,
        "orientation": "v",
        "dir": "down",
        "color": "#555e68",
        "style": "bus"
      },
      {
        "id": "v4",
        "x": 0,
        "y": 7,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#6e7c6d",
        "style": "van"
      },
      {
        "id": "v5",
        "x": 5,
        "y": 6,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#e5b132",
        "style": "taxi"
      },
      {
        "id": "v6",
        "x": 1,
        "y": 4,
        "length": 3,
        "orientation": "v",
        "dir": "up",
        "color": "#bf6c5a",
        "style": "bus"
      },
      {
        "id": "v7",
        "x": 2,
        "y": 4,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#3f5975",
        "style": "sedan"
      },
      {
        "id": "v8",
        "x": 4,
        "y": 1,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#4c8076",
        "style": "sedan"
      },
      {
        "id": "v9",
        "x": 1,
        "y": 3,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#cf9a36",
        "style": "van"
      },
      {
        "id": "v10",
        "x": 3,
        "y": 3,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#dedad0",
        "style": "sedan"
      },
      {
        "id": "v11",
        "x": 4,
        "y": 3,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#555e68",
        "style": "coupe"
      },
      {
        "id": "v12",
        "x": 2,
        "y": 1,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#3f5975",
        "style": "suv"
      }
    ]
  },
  {
    "id": 53,
    "name": "Crosswalk Bay",
    "difficulty": "Very Hard",
    "cols": 7,
    "rows": 8,
    "exits": [
      {
        "dir": "right",
        "index": 2
      },
      {
        "dir": "up",
        "index": 3
      },
      {
        "dir": "up",
        "index": 5
      },
      {
        "dir": "down",
        "index": 0
      },
      {
        "dir": "up",
        "index": 2
      },
      {
        "dir": "right",
        "index": 4
      },
      {
        "dir": "right",
        "index": 5
      },
      {
        "dir": "right",
        "index": 7
      },
      {
        "dir": "up",
        "index": 4
      }
    ],
    "par": 5,
    "vehicles": [
      {
        "id": "hero",
        "x": 0,
        "y": 2,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#e04632",
        "accentColor": "#f8f5ec",
        "style": "hero",
        "isTarget": true
      },
      {
        "id": "v1",
        "x": 3,
        "y": 1,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#dedad0",
        "style": "sedan"
      },
      {
        "id": "v2",
        "x": 5,
        "y": 1,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#555e68",
        "style": "coupe"
      },
      {
        "id": "v3",
        "x": 0,
        "y": 4,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#6e7c6d",
        "style": "van"
      },
      {
        "id": "v4",
        "x": 2,
        "y": 1,
        "length": 3,
        "orientation": "v",
        "dir": "up",
        "color": "#e5b132",
        "style": "bus"
      },
      {
        "id": "v5",
        "x": 5,
        "y": 6,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#bf6c5a",
        "style": "coupe"
      },
      {
        "id": "v6",
        "x": 4,
        "y": 4,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#3f5975",
        "style": "suv"
      },
      {
        "id": "v7",
        "x": 2,
        "y": 5,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#4f7390",
        "style": "coupe"
      },
      {
        "id": "v8",
        "x": 2,
        "y": 7,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#4c8076",
        "style": "suv"
      },
      {
        "id": "v9",
        "x": 4,
        "y": 2,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#4c8076",
        "style": "suv"
      }
    ]
  },
  {
    "id": 54,
    "name": "Union Core",
    "difficulty": "Very Hard",
    "cols": 7,
    "rows": 7,
    "exits": [
      {
        "dir": "down",
        "index": 4
      },
      {
        "dir": "right",
        "index": 3
      },
      {
        "dir": "left",
        "index": 5
      },
      {
        "dir": "down",
        "index": 1
      },
      {
        "dir": "right",
        "index": 2
      },
      {
        "dir": "right",
        "index": 1
      },
      {
        "dir": "up",
        "index": 1
      },
      {
        "dir": "right",
        "index": 6
      },
      {
        "dir": "left",
        "index": 6
      },
      {
        "dir": "right",
        "index": 4
      },
      {
        "dir": "left",
        "index": 0
      },
      {
        "dir": "down",
        "index": 0
      }
    ],
    "par": 6,
    "vehicles": [
      {
        "id": "hero",
        "x": 4,
        "y": 0,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#e04632",
        "accentColor": "#f8f5ec",
        "style": "hero",
        "isTarget": true
      },
      {
        "id": "v1",
        "x": 3,
        "y": 3,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#555e68",
        "style": "suv"
      },
      {
        "id": "v2",
        "x": 4,
        "y": 5,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#6e7c6d",
        "style": "van"
      },
      {
        "id": "v3",
        "x": 1,
        "y": 1,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#e5b132",
        "style": "taxi"
      },
      {
        "id": "v4",
        "x": 2,
        "y": 2,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#bf6c5a",
        "style": "coupe"
      },
      {
        "id": "v5",
        "x": 2,
        "y": 4,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#3f5975",
        "style": "sedan"
      },
      {
        "id": "v6",
        "x": 2,
        "y": 1,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#4f7390",
        "style": "coupe"
      },
      {
        "id": "v7",
        "x": 1,
        "y": 3,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#4c8076",
        "style": "suv"
      },
      {
        "id": "v8",
        "x": 4,
        "y": 6,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#dedad0",
        "style": "sedan"
      },
      {
        "id": "v9",
        "x": 4,
        "y": 2,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#6e7c6d",
        "style": "suv"
      },
      {
        "id": "v10",
        "x": 4,
        "y": 4,
        "length": 3,
        "orientation": "h",
        "dir": "right",
        "color": "#4f7390",
        "style": "bus"
      },
      {
        "id": "v11",
        "x": 1,
        "y": 0,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#4c8076",
        "style": "sedan"
      },
      {
        "id": "v12",
        "x": 0,
        "y": 5,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#dedad0",
        "style": "van"
      }
    ]
  },
  {
    "id": 55,
    "name": "Transit Ramp",
    "difficulty": "Very Hard",
    "cols": 8,
    "rows": 7,
    "exits": [
      {
        "dir": "up",
        "index": 2
      },
      {
        "dir": "right",
        "index": 3
      },
      {
        "dir": "right",
        "index": 1
      },
      {
        "dir": "right",
        "index": 4
      },
      {
        "dir": "left",
        "index": 0
      },
      {
        "dir": "down",
        "index": 1
      },
      {
        "dir": "up",
        "index": 7
      },
      {
        "dir": "left",
        "index": 4
      }
    ],
    "par": 5,
    "vehicles": [
      {
        "id": "hero",
        "x": 2,
        "y": 5,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#e04632",
        "accentColor": "#f8f5ec",
        "style": "hero",
        "isTarget": true
      },
      {
        "id": "v1",
        "x": 2,
        "y": 3,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#6e7c6d",
        "style": "van"
      },
      {
        "id": "v2",
        "x": 1,
        "y": 1,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#e5b132",
        "style": "taxi"
      },
      {
        "id": "v3",
        "x": 3,
        "y": 4,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#bf6c5a",
        "style": "coupe"
      },
      {
        "id": "v4",
        "x": 6,
        "y": 1,
        "length": 3,
        "orientation": "v",
        "dir": "up",
        "color": "#3f5975",
        "style": "bus"
      },
      {
        "id": "v5",
        "x": 6,
        "y": 0,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#4f7390",
        "style": "sedan"
      },
      {
        "id": "v6",
        "x": 1,
        "y": 5,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#4c8076",
        "style": "suv"
      },
      {
        "id": "v7",
        "x": 5,
        "y": 4,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#cf9a36",
        "style": "sedan"
      },
      {
        "id": "v8",
        "x": 7,
        "y": 4,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#6c5a74",
        "style": "coupe"
      },
      {
        "id": "v9",
        "x": 2,
        "y": 0,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#6c5a74",
        "style": "coupe"
      },
      {
        "id": "v10",
        "x": 1,
        "y": 4,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#dedad0",
        "style": "van"
      }
    ]
  },
  {
    "id": 56,
    "name": "Corner Gate",
    "difficulty": "Very Hard",
    "cols": 7,
    "rows": 8,
    "exits": [
      {
        "dir": "left",
        "index": 3
      },
      {
        "dir": "up",
        "index": 3
      },
      {
        "dir": "down",
        "index": 1
      },
      {
        "dir": "left",
        "index": 1
      },
      {
        "dir": "left",
        "index": 7
      },
      {
        "dir": "left",
        "index": 6
      },
      {
        "dir": "right",
        "index": 2
      },
      {
        "dir": "right",
        "index": 0
      },
      {
        "dir": "down",
        "index": 2
      }
    ],
    "par": 6,
    "vehicles": [
      {
        "id": "hero",
        "x": 5,
        "y": 3,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#e04632",
        "accentColor": "#f8f5ec",
        "style": "hero",
        "isTarget": true
      },
      {
        "id": "v1",
        "x": 3,
        "y": 2,
        "length": 3,
        "orientation": "v",
        "dir": "up",
        "color": "#e5b132",
        "style": "bus"
      },
      {
        "id": "v2",
        "x": 1,
        "y": 2,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#bf6c5a",
        "style": "sedan"
      },
      {
        "id": "v3",
        "x": 2,
        "y": 1,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#3f5975",
        "style": "suv"
      },
      {
        "id": "v4",
        "x": 2,
        "y": 7,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#4f7390",
        "style": "sedan"
      },
      {
        "id": "v5",
        "x": 2,
        "y": 6,
        "length": 3,
        "orientation": "h",
        "dir": "left",
        "color": "#cf9a36",
        "style": "bus"
      },
      {
        "id": "v6",
        "x": 0,
        "y": 1,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#6c5a74",
        "style": "coupe"
      },
      {
        "id": "v7",
        "x": 5,
        "y": 2,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#dedad0",
        "style": "van"
      },
      {
        "id": "v8",
        "x": 0,
        "y": 0,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#555e68",
        "style": "suv"
      },
      {
        "id": "v9",
        "x": 0,
        "y": 6,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#4c8076",
        "style": "sedan"
      },
      {
        "id": "v10",
        "x": 2,
        "y": 3,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#cf9a36",
        "style": "van"
      }
    ]
  },
  {
    "id": 57,
    "name": "Eastbound Hub",
    "difficulty": "Very Hard",
    "cols": 8,
    "rows": 7,
    "exits": [
      {
        "dir": "up",
        "index": 2
      },
      {
        "dir": "left",
        "index": 3
      },
      {
        "dir": "right",
        "index": 1
      },
      {
        "dir": "up",
        "index": 5
      },
      {
        "dir": "left",
        "index": 5
      },
      {
        "dir": "down",
        "index": 6
      },
      {
        "dir": "left",
        "index": 2
      },
      {
        "dir": "up",
        "index": 4
      },
      {
        "dir": "up",
        "index": 3
      }
    ],
    "par": 7,
    "vehicles": [
      {
        "id": "hero",
        "x": 2,
        "y": 5,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#e04632",
        "accentColor": "#f8f5ec",
        "style": "hero",
        "isTarget": true
      },
      {
        "id": "v1",
        "x": 2,
        "y": 3,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#bf6c5a",
        "style": "sedan"
      },
      {
        "id": "v2",
        "x": 1,
        "y": 1,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#3f5975",
        "style": "sedan"
      },
      {
        "id": "v3",
        "x": 5,
        "y": 1,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#4f7390",
        "style": "coupe"
      },
      {
        "id": "v4",
        "x": 4,
        "y": 5,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#4c8076",
        "style": "sedan"
      },
      {
        "id": "v5",
        "x": 6,
        "y": 5,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#cf9a36",
        "style": "sedan"
      },
      {
        "id": "v6",
        "x": 1,
        "y": 2,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#dedad0",
        "style": "sedan"
      },
      {
        "id": "v7",
        "x": 4,
        "y": 2,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#555e68",
        "style": "coupe"
      },
      {
        "id": "v8",
        "x": 1,
        "y": 3,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#6e7c6d",
        "style": "van"
      },
      {
        "id": "v9",
        "x": 3,
        "y": 4,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#6c5a74",
        "style": "sedan"
      },
      {
        "id": "v10",
        "x": 4,
        "y": 0,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#cf9a36",
        "style": "van"
      },
      {
        "id": "v11",
        "x": 3,
        "y": 1,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#6c5a74",
        "style": "sedan"
      }
    ]
  },
  {
    "id": 58,
    "name": "Midtown Jam",
    "difficulty": "Very Hard",
    "cols": 7,
    "rows": 7,
    "exits": [
      {
        "dir": "right",
        "index": 2
      },
      {
        "dir": "down",
        "index": 3
      },
      {
        "dir": "up",
        "index": 5
      },
      {
        "dir": "left",
        "index": 5
      },
      {
        "dir": "down",
        "index": 2
      },
      {
        "dir": "up",
        "index": 1
      },
      {
        "dir": "up",
        "index": 4
      },
      {
        "dir": "right",
        "index": 0
      },
      {
        "dir": "down",
        "index": 6
      }
    ],
    "par": 6,
    "vehicles": [
      {
        "id": "hero",
        "x": 0,
        "y": 2,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#e04632",
        "accentColor": "#f8f5ec",
        "style": "hero",
        "isTarget": true
      },
      {
        "id": "v1",
        "x": 3,
        "y": 2,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#3f5975",
        "style": "suv"
      },
      {
        "id": "v2",
        "x": 5,
        "y": 2,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#4f7390",
        "style": "sedan"
      },
      {
        "id": "v3",
        "x": 3,
        "y": 5,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#4c8076",
        "style": "suv"
      },
      {
        "id": "v4",
        "x": 2,
        "y": 1,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#cf9a36",
        "style": "sedan"
      },
      {
        "id": "v5",
        "x": 1,
        "y": 4,
        "length": 3,
        "orientation": "v",
        "dir": "up",
        "color": "#6c5a74",
        "style": "bus"
      },
      {
        "id": "v6",
        "x": 4,
        "y": 0,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#dedad0",
        "style": "van"
      },
      {
        "id": "v7",
        "x": 4,
        "y": 3,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#555e68",
        "style": "coupe"
      },
      {
        "id": "v8",
        "x": 5,
        "y": 0,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#6e7c6d",
        "style": "van"
      },
      {
        "id": "v9",
        "x": 6,
        "y": 2,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#cf9a36",
        "style": "van"
      }
    ]
  },
  {
    "id": 59,
    "name": "Plaza Ring",
    "difficulty": "Very Hard",
    "cols": 8,
    "rows": 7,
    "exits": [
      {
        "dir": "left",
        "index": 5
      },
      {
        "dir": "down",
        "index": 4
      },
      {
        "dir": "down",
        "index": 2
      },
      {
        "dir": "up",
        "index": 0
      },
      {
        "dir": "right",
        "index": 3
      },
      {
        "dir": "down",
        "index": 3
      },
      {
        "dir": "up",
        "index": 3
      }
    ],
    "par": 6,
    "vehicles": [
      {
        "id": "hero",
        "x": 6,
        "y": 5,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#e04632",
        "accentColor": "#f8f5ec",
        "style": "hero",
        "isTarget": true
      },
      {
        "id": "v1",
        "x": 4,
        "y": 5,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#4f7390",
        "style": "coupe"
      },
      {
        "id": "v2",
        "x": 2,
        "y": 4,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#4c8076",
        "style": "sedan"
      },
      {
        "id": "v3",
        "x": 0,
        "y": 4,
        "length": 3,
        "orientation": "v",
        "dir": "up",
        "color": "#cf9a36",
        "style": "bus"
      },
      {
        "id": "v4",
        "x": 3,
        "y": 4,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#6c5a74",
        "style": "sedan"
      },
      {
        "id": "v5",
        "x": 4,
        "y": 0,
        "length": 3,
        "orientation": "v",
        "dir": "up",
        "color": "#dedad0",
        "style": "bus"
      },
      {
        "id": "v6",
        "x": 4,
        "y": 3,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#555e68",
        "style": "coupe"
      },
      {
        "id": "v7",
        "x": 3,
        "y": 0,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#6e7c6d",
        "style": "van"
      },
      {
        "id": "v8",
        "x": 7,
        "y": 2,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#e5b132",
        "style": "taxi"
      },
      {
        "id": "v9",
        "x": 3,
        "y": 5,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#4c8076",
        "style": "suv"
      }
    ]
  },
  {
    "id": 60,
    "name": "Summit Cross",
    "difficulty": "Very Hard",
    "cols": 7,
    "rows": 8,
    "exits": [
      {
        "dir": "right",
        "index": 3
      },
      {
        "dir": "up",
        "index": 3
      },
      {
        "dir": "down",
        "index": 5
      },
      {
        "dir": "up",
        "index": 4
      },
      {
        "dir": "left",
        "index": 2
      },
      {
        "dir": "up",
        "index": 2
      },
      {
        "dir": "left",
        "index": 4
      },
      {
        "dir": "down",
        "index": 2
      },
      {
        "dir": "down",
        "index": 6
      }
    ],
    "par": 7,
    "vehicles": [
      {
        "id": "hero",
        "x": 0,
        "y": 3,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#e04632",
        "accentColor": "#f8f5ec",
        "style": "hero",
        "isTarget": true
      },
      {
        "id": "v1",
        "x": 5,
        "y": 2,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#cf9a36",
        "style": "sedan"
      },
      {
        "id": "v2",
        "x": 4,
        "y": 2,
        "length": 3,
        "orientation": "v",
        "dir": "up",
        "color": "#6c5a74",
        "style": "bus"
      },
      {
        "id": "v3",
        "x": 0,
        "y": 2,
        "length": 3,
        "orientation": "h",
        "dir": "left",
        "color": "#dedad0",
        "style": "bus"
      },
      {
        "id": "v4",
        "x": 2,
        "y": 6,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#555e68",
        "style": "coupe"
      },
      {
        "id": "v5",
        "x": 5,
        "y": 4,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#6e7c6d",
        "style": "van"
      },
      {
        "id": "v6",
        "x": 4,
        "y": 5,
        "length": 3,
        "orientation": "v",
        "dir": "up",
        "color": "#e5b132",
        "style": "bus"
      },
      {
        "id": "v7",
        "x": 3,
        "y": 3,
        "length": 3,
        "orientation": "v",
        "dir": "up",
        "color": "#4c8076",
        "style": "bus"
      },
      {
        "id": "v8",
        "x": 2,
        "y": 3,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#3f5975",
        "style": "suv"
      },
      {
        "id": "v9",
        "x": 6,
        "y": 2,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#4f7390",
        "style": "sedan"
      }
    ]
  },
  {
    "id": 61,
    "name": "Gridlock Lock",
    "difficulty": "Very Hard",
    "cols": 7,
    "rows": 7,
    "exits": [
      {
        "dir": "left",
        "index": 2
      },
      {
        "dir": "down",
        "index": 3
      },
      {
        "dir": "down",
        "index": 1
      },
      {
        "dir": "down",
        "index": 2
      },
      {
        "dir": "left",
        "index": 0
      },
      {
        "dir": "right",
        "index": 5
      },
      {
        "dir": "left",
        "index": 5
      },
      {
        "dir": "down",
        "index": 4
      }
    ],
    "par": 8,
    "vehicles": [
      {
        "id": "hero",
        "x": 5,
        "y": 2,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#e04632",
        "accentColor": "#f8f5ec",
        "style": "hero",
        "isTarget": true
      },
      {
        "id": "v1",
        "x": 3,
        "y": 2,
        "length": 3,
        "orientation": "v",
        "dir": "down",
        "color": "#cf9a36",
        "style": "bus"
      },
      {
        "id": "v2",
        "x": 1,
        "y": 2,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#6c5a74",
        "style": "sedan"
      },
      {
        "id": "v3",
        "x": 5,
        "y": 4,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#dedad0",
        "style": "sedan"
      },
      {
        "id": "v4",
        "x": 2,
        "y": 1,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#555e68",
        "style": "suv"
      },
      {
        "id": "v5",
        "x": 4,
        "y": 0,
        "length": 3,
        "orientation": "h",
        "dir": "left",
        "color": "#6e7c6d",
        "style": "bus"
      },
      {
        "id": "v6",
        "x": 5,
        "y": 5,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#e5b132",
        "style": "taxi"
      },
      {
        "id": "v7",
        "x": 3,
        "y": 0,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#3f5975",
        "style": "suv"
      },
      {
        "id": "v8",
        "x": 4,
        "y": 3,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#4f7390",
        "style": "sedan"
      },
      {
        "id": "v9",
        "x": 3,
        "y": 5,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#bf6c5a",
        "style": "coupe"
      },
      {
        "id": "v10",
        "x": 4,
        "y": 1,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#cf9a36",
        "style": "sedan"
      }
    ]
  },
  {
    "id": 62,
    "name": "Exchange Lot",
    "difficulty": "Very Hard",
    "cols": 8,
    "rows": 7,
    "exits": [
      {
        "dir": "up",
        "index": 3
      },
      {
        "dir": "right",
        "index": 3
      },
      {
        "dir": "left",
        "index": 1
      },
      {
        "dir": "left",
        "index": 2
      },
      {
        "dir": "down",
        "index": 5
      },
      {
        "dir": "down",
        "index": 6
      },
      {
        "dir": "right",
        "index": 0
      }
    ],
    "par": 7,
    "vehicles": [
      {
        "id": "hero",
        "x": 3,
        "y": 5,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#e04632",
        "accentColor": "#f8f5ec",
        "style": "hero",
        "isTarget": true
      },
      {
        "id": "v1",
        "x": 2,
        "y": 3,
        "length": 3,
        "orientation": "h",
        "dir": "right",
        "color": "#6c5a74",
        "style": "bus"
      },
      {
        "id": "v2",
        "x": 3,
        "y": 1,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#dedad0",
        "style": "van"
      },
      {
        "id": "v3",
        "x": 0,
        "y": 2,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#555e68",
        "style": "coupe"
      },
      {
        "id": "v4",
        "x": 5,
        "y": 0,
        "length": 3,
        "orientation": "v",
        "dir": "down",
        "color": "#6e7c6d",
        "style": "bus"
      },
      {
        "id": "v5",
        "x": 6,
        "y": 2,
        "length": 3,
        "orientation": "v",
        "dir": "down",
        "color": "#e5b132",
        "style": "bus"
      },
      {
        "id": "v6",
        "x": 2,
        "y": 0,
        "length": 3,
        "orientation": "h",
        "dir": "right",
        "color": "#bf6c5a",
        "style": "bus"
      },
      {
        "id": "v7",
        "x": 7,
        "y": 0,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#3f5975",
        "style": "sedan"
      },
      {
        "id": "v8",
        "x": 6,
        "y": 0,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#4f7390",
        "style": "sedan"
      },
      {
        "id": "v9",
        "x": 5,
        "y": 4,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#4c8076",
        "style": "sedan"
      }
    ]
  },
  {
    "id": 63,
    "name": "Tower Turn",
    "difficulty": "Very Hard",
    "cols": 7,
    "rows": 7,
    "exits": [
      {
        "dir": "right",
        "index": 3
      },
      {
        "dir": "up",
        "index": 3
      },
      {
        "dir": "up",
        "index": 5
      },
      {
        "dir": "left",
        "index": 5
      },
      {
        "dir": "down",
        "index": 2
      },
      {
        "dir": "left",
        "index": 0
      },
      {
        "dir": "right",
        "index": 0
      }
    ],
    "par": 7,
    "vehicles": [
      {
        "id": "hero",
        "x": 0,
        "y": 3,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#e04632",
        "accentColor": "#f8f5ec",
        "style": "hero",
        "isTarget": true
      },
      {
        "id": "v1",
        "x": 3,
        "y": 2,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#dedad0",
        "style": "sedan"
      },
      {
        "id": "v2",
        "x": 5,
        "y": 2,
        "length": 3,
        "orientation": "v",
        "dir": "up",
        "color": "#555e68",
        "style": "bus"
      },
      {
        "id": "v3",
        "x": 1,
        "y": 0,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#6e7c6d",
        "style": "suv"
      },
      {
        "id": "v4",
        "x": 5,
        "y": 5,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#e5b132",
        "style": "taxi"
      },
      {
        "id": "v5",
        "x": 1,
        "y": 5,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#bf6c5a",
        "style": "coupe"
      },
      {
        "id": "v6",
        "x": 2,
        "y": 2,
        "length": 3,
        "orientation": "v",
        "dir": "down",
        "color": "#3f5975",
        "style": "bus"
      },
      {
        "id": "v7",
        "x": 6,
        "y": 0,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#4c8076",
        "style": "sedan"
      },
      {
        "id": "v8",
        "x": 3,
        "y": 0,
        "length": 3,
        "orientation": "h",
        "dir": "right",
        "color": "#4f7390",
        "style": "bus"
      }
    ]
  },
  {
    "id": 64,
    "name": "Metro Lane",
    "difficulty": "Very Hard",
    "cols": 7,
    "rows": 7,
    "exits": [
      {
        "dir": "up",
        "index": 4
      },
      {
        "dir": "right",
        "index": 3
      },
      {
        "dir": "left",
        "index": 1
      },
      {
        "dir": "up",
        "index": 0
      },
      {
        "dir": "down",
        "index": 3
      },
      {
        "dir": "up",
        "index": 1
      },
      {
        "dir": "right",
        "index": 2
      },
      {
        "dir": "left",
        "index": 0
      }
    ],
    "par": 5,
    "vehicles": [
      {
        "id": "hero",
        "x": 4,
        "y": 5,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#e04632",
        "accentColor": "#f8f5ec",
        "style": "hero",
        "isTarget": true
      },
      {
        "id": "v1",
        "x": 3,
        "y": 3,
        "length": 3,
        "orientation": "h",
        "dir": "right",
        "color": "#555e68",
        "style": "bus"
      },
      {
        "id": "v2",
        "x": 4,
        "y": 1,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#6e7c6d",
        "style": "van"
      },
      {
        "id": "v3",
        "x": 0,
        "y": 3,
        "length": 3,
        "orientation": "v",
        "dir": "up",
        "color": "#e5b132",
        "style": "bus"
      },
      {
        "id": "v4",
        "x": 5,
        "y": 0,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#bf6c5a",
        "style": "sedan"
      },
      {
        "id": "v5",
        "x": 3,
        "y": 1,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#3f5975",
        "style": "sedan"
      },
      {
        "id": "v6",
        "x": 5,
        "y": 5,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#4f7390",
        "style": "coupe"
      },
      {
        "id": "v7",
        "x": 1,
        "y": 4,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#4c8076",
        "style": "suv"
      },
      {
        "id": "v8",
        "x": 1,
        "y": 2,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#cf9a36",
        "style": "sedan"
      },
      {
        "id": "v9",
        "x": 3,
        "y": 4,
        "length": 3,
        "orientation": "v",
        "dir": "down",
        "color": "#6c5a74",
        "style": "bus"
      },
      {
        "id": "v10",
        "x": 3,
        "y": 0,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#4c8076",
        "style": "sedan"
      }
    ]
  },
  {
    "id": 65,
    "name": "Arcade Rush",
    "difficulty": "Very Hard",
    "cols": 7,
    "rows": 8,
    "exits": [
      {
        "dir": "up",
        "index": 1
      },
      {
        "dir": "left",
        "index": 4
      },
      {
        "dir": "right",
        "index": 2
      },
      {
        "dir": "down",
        "index": 4
      },
      {
        "dir": "right",
        "index": 1
      },
      {
        "dir": "right",
        "index": 5
      },
      {
        "dir": "down",
        "index": 5
      },
      {
        "dir": "up",
        "index": 0
      },
      {
        "dir": "left",
        "index": 1
      }
    ],
    "par": 7,
    "vehicles": [
      {
        "id": "hero",
        "x": 1,
        "y": 6,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#e04632",
        "accentColor": "#f8f5ec",
        "style": "hero",
        "isTarget": true
      },
      {
        "id": "v1",
        "x": 1,
        "y": 4,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#6e7c6d",
        "style": "suv"
      },
      {
        "id": "v2",
        "x": 1,
        "y": 2,
        "length": 3,
        "orientation": "h",
        "dir": "right",
        "color": "#e5b132",
        "style": "bus"
      },
      {
        "id": "v3",
        "x": 4,
        "y": 0,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#bf6c5a",
        "style": "coupe"
      },
      {
        "id": "v4",
        "x": 0,
        "y": 1,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#3f5975",
        "style": "sedan"
      },
      {
        "id": "v5",
        "x": 4,
        "y": 6,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#4f7390",
        "style": "sedan"
      },
      {
        "id": "v6",
        "x": 3,
        "y": 5,
        "length": 3,
        "orientation": "h",
        "dir": "right",
        "color": "#4c8076",
        "style": "bus"
      },
      {
        "id": "v7",
        "x": 5,
        "y": 3,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#cf9a36",
        "style": "sedan"
      },
      {
        "id": "v8",
        "x": 5,
        "y": 2,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#6c5a74",
        "style": "coupe"
      },
      {
        "id": "v9",
        "x": 0,
        "y": 4,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#dedad0",
        "style": "van"
      },
      {
        "id": "v10",
        "x": 4,
        "y": 2,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#dedad0",
        "style": "sedan"
      },
      {
        "id": "v11",
        "x": 3,
        "y": 4,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#6e7c6d",
        "style": "van"
      }
    ]
  },
  {
    "id": 66,
    "name": "Apex Yard",
    "difficulty": "Very Hard",
    "cols": 8,
    "rows": 7,
    "exits": [
      {
        "dir": "down",
        "index": 5
      },
      {
        "dir": "left",
        "index": 3
      },
      {
        "dir": "right",
        "index": 5
      },
      {
        "dir": "left",
        "index": 0
      },
      {
        "dir": "left",
        "index": 5
      },
      {
        "dir": "right",
        "index": 6
      },
      {
        "dir": "right",
        "index": 4
      },
      {
        "dir": "right",
        "index": 2
      },
      {
        "dir": "left",
        "index": 6
      }
    ],
    "par": 6,
    "vehicles": [
      {
        "id": "hero",
        "x": 5,
        "y": 0,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#e04632",
        "accentColor": "#f8f5ec",
        "style": "hero",
        "isTarget": true
      },
      {
        "id": "v1",
        "x": 5,
        "y": 3,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#e5b132",
        "style": "taxi"
      },
      {
        "id": "v2",
        "x": 5,
        "y": 5,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#bf6c5a",
        "style": "coupe"
      },
      {
        "id": "v3",
        "x": 2,
        "y": 0,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#3f5975",
        "style": "suv"
      },
      {
        "id": "v4",
        "x": 1,
        "y": 0,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#4f7390",
        "style": "coupe"
      },
      {
        "id": "v5",
        "x": 1,
        "y": 5,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#4c8076",
        "style": "suv"
      },
      {
        "id": "v6",
        "x": 6,
        "y": 6,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#cf9a36",
        "style": "sedan"
      },
      {
        "id": "v7",
        "x": 5,
        "y": 4,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#6c5a74",
        "style": "sedan"
      },
      {
        "id": "v8",
        "x": 5,
        "y": 2,
        "length": 3,
        "orientation": "h",
        "dir": "right",
        "color": "#4c8076",
        "style": "bus"
      },
      {
        "id": "v9",
        "x": 4,
        "y": 6,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#cf9a36",
        "style": "sedan"
      }
    ]
  },
  {
    "id": 67,
    "name": "Overpass Deck",
    "difficulty": "Very Hard",
    "cols": 7,
    "rows": 7,
    "exits": [
      {
        "dir": "left",
        "index": 2
      },
      {
        "dir": "up",
        "index": 3
      },
      {
        "dir": "down",
        "index": 1
      },
      {
        "dir": "up",
        "index": 1
      },
      {
        "dir": "left",
        "index": 6
      },
      {
        "dir": "right",
        "index": 4
      },
      {
        "dir": "down",
        "index": 2
      },
      {
        "dir": "down",
        "index": 4
      }
    ],
    "par": 8,
    "vehicles": [
      {
        "id": "hero",
        "x": 5,
        "y": 2,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#e04632",
        "accentColor": "#f8f5ec",
        "style": "hero",
        "isTarget": true
      },
      {
        "id": "v1",
        "x": 3,
        "y": 2,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#bf6c5a",
        "style": "coupe"
      },
      {
        "id": "v2",
        "x": 1,
        "y": 2,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#3f5975",
        "style": "suv"
      },
      {
        "id": "v3",
        "x": 1,
        "y": 5,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#4f7390",
        "style": "sedan"
      },
      {
        "id": "v4",
        "x": 3,
        "y": 0,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#4c8076",
        "style": "suv"
      },
      {
        "id": "v5",
        "x": 4,
        "y": 6,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#cf9a36",
        "style": "van"
      },
      {
        "id": "v6",
        "x": 4,
        "y": 0,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#dedad0",
        "style": "sedan"
      },
      {
        "id": "v7",
        "x": 1,
        "y": 4,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#4c8076",
        "style": "suv"
      },
      {
        "id": "v8",
        "x": 2,
        "y": 2,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#cf9a36",
        "style": "sedan"
      },
      {
        "id": "v9",
        "x": 3,
        "y": 4,
        "length": 3,
        "orientation": "h",
        "dir": "right",
        "color": "#6c5a74",
        "style": "bus"
      },
      {
        "id": "v10",
        "x": 4,
        "y": 1,
        "length": 3,
        "orientation": "v",
        "dir": "down",
        "color": "#6e7c6d",
        "style": "bus"
      }
    ]
  },
  {
    "id": 68,
    "name": "Loop Row",
    "difficulty": "Very Hard",
    "cols": 8,
    "rows": 7,
    "exits": [
      {
        "dir": "left",
        "index": 1
      },
      {
        "dir": "up",
        "index": 4
      },
      {
        "dir": "up",
        "index": 2
      },
      {
        "dir": "down",
        "index": 4
      },
      {
        "dir": "right",
        "index": 0
      },
      {
        "dir": "up",
        "index": 1
      },
      {
        "dir": "left",
        "index": 4
      },
      {
        "dir": "left",
        "index": 2
      },
      {
        "dir": "up",
        "index": 5
      },
      {
        "dir": "up",
        "index": 3
      },
      {
        "dir": "right",
        "index": 6
      },
      {
        "dir": "down",
        "index": 3
      }
    ],
    "par": 6,
    "vehicles": [
      {
        "id": "hero",
        "x": 6,
        "y": 1,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#e04632",
        "accentColor": "#f8f5ec",
        "style": "hero",
        "isTarget": true
      },
      {
        "id": "v1",
        "x": 4,
        "y": 0,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#3f5975",
        "style": "sedan"
      },
      {
        "id": "v2",
        "x": 2,
        "y": 0,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#4f7390",
        "style": "sedan"
      },
      {
        "id": "v3",
        "x": 4,
        "y": 3,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#4c8076",
        "style": "sedan"
      },
      {
        "id": "v4",
        "x": 6,
        "y": 0,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#cf9a36",
        "style": "van"
      },
      {
        "id": "v5",
        "x": 2,
        "y": 2,
        "length": 3,
        "orientation": "h",
        "dir": "right",
        "color": "#6c5a74",
        "style": "bus"
      },
      {
        "id": "v6",
        "x": 1,
        "y": 2,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#dedad0",
        "style": "sedan"
      },
      {
        "id": "v7",
        "x": 0,
        "y": 4,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#555e68",
        "style": "suv"
      },
      {
        "id": "v8",
        "x": 5,
        "y": 2,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#6e7c6d",
        "style": "van"
      },
      {
        "id": "v9",
        "x": 6,
        "y": 4,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#e5b132",
        "style": "taxi"
      },
      {
        "id": "v10",
        "x": 0,
        "y": 1,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#4c8076",
        "style": "sedan"
      },
      {
        "id": "v11",
        "x": 5,
        "y": 0,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#cf9a36",
        "style": "sedan"
      },
      {
        "id": "v12",
        "x": 3,
        "y": 0,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#555e68",
        "style": "coupe"
      },
      {
        "id": "v13",
        "x": 6,
        "y": 6,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#6e7c6d",
        "style": "suv"
      },
      {
        "id": "v14",
        "x": 3,
        "y": 4,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#e5b132",
        "style": "taxi"
      },
      {
        "id": "v15",
        "x": 2,
        "y": 6,
        "length": 3,
        "orientation": "h",
        "dir": "right",
        "color": "#bf6c5a",
        "style": "bus"
      },
      {
        "id": "v16",
        "x": 0,
        "y": 6,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#3f5975",
        "style": "suv"
      },
      {
        "id": "v17",
        "x": 5,
        "y": 5,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#4f7390",
        "style": "coupe"
      },
      {
        "id": "v18",
        "x": 0,
        "y": 0,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#4c8076",
        "style": "sedan"
      }
    ]
  },
  {
    "id": 69,
    "name": "Station Block",
    "difficulty": "Very Hard",
    "cols": 8,
    "rows": 7,
    "exits": [
      {
        "dir": "up",
        "index": 5
      },
      {
        "dir": "left",
        "index": 3
      },
      {
        "dir": "left",
        "index": 1
      },
      {
        "dir": "down",
        "index": 2
      },
      {
        "dir": "left",
        "index": 5
      },
      {
        "dir": "up",
        "index": 7
      },
      {
        "dir": "right",
        "index": 4
      }
    ],
    "par": 6,
    "vehicles": [
      {
        "id": "hero",
        "x": 5,
        "y": 5,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#e04632",
        "accentColor": "#f8f5ec",
        "style": "hero",
        "isTarget": true
      },
      {
        "id": "v1",
        "x": 5,
        "y": 3,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#4f7390",
        "style": "coupe"
      },
      {
        "id": "v2",
        "x": 5,
        "y": 1,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#4c8076",
        "style": "suv"
      },
      {
        "id": "v3",
        "x": 6,
        "y": 5,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#cf9a36",
        "style": "van"
      },
      {
        "id": "v4",
        "x": 2,
        "y": 4,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#6c5a74",
        "style": "coupe"
      },
      {
        "id": "v5",
        "x": 0,
        "y": 5,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#dedad0",
        "style": "van"
      },
      {
        "id": "v6",
        "x": 0,
        "y": 3,
        "length": 3,
        "orientation": "h",
        "dir": "left",
        "color": "#555e68",
        "style": "bus"
      },
      {
        "id": "v7",
        "x": 7,
        "y": 0,
        "length": 3,
        "orientation": "v",
        "dir": "down",
        "color": "#6e7c6d",
        "style": "bus"
      },
      {
        "id": "v8",
        "x": 5,
        "y": 4,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#cf9a36",
        "style": "van"
      },
      {
        "id": "v9",
        "x": 3,
        "y": 3,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#6c5a74",
        "style": "coupe"
      }
    ]
  },
  {
    "id": 70,
    "name": "Bridge Switch",
    "difficulty": "Very Hard",
    "cols": 8,
    "rows": 8,
    "exits": [
      {
        "dir": "down",
        "index": 1
      },
      {
        "dir": "left",
        "index": 3
      },
      {
        "dir": "left",
        "index": 5
      },
      {
        "dir": "left",
        "index": 7
      },
      {
        "dir": "up",
        "index": 2
      },
      {
        "dir": "right",
        "index": 2
      },
      {
        "dir": "right",
        "index": 3
      },
      {
        "dir": "down",
        "index": 7
      },
      {
        "dir": "left",
        "index": 4
      },
      {
        "dir": "left",
        "index": 6
      },
      {
        "dir": "right",
        "index": 6
      }
    ],
    "par": 5,
    "vehicles": [
      {
        "id": "hero",
        "x": 1,
        "y": 0,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#e04632",
        "accentColor": "#f8f5ec",
        "style": "hero",
        "isTarget": true
      },
      {
        "id": "v1",
        "x": 1,
        "y": 3,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#4c8076",
        "style": "sedan"
      },
      {
        "id": "v2",
        "x": 0,
        "y": 5,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#cf9a36",
        "style": "sedan"
      },
      {
        "id": "v3",
        "x": 0,
        "y": 7,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#6c5a74",
        "style": "coupe"
      },
      {
        "id": "v4",
        "x": 2,
        "y": 1,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#dedad0",
        "style": "van"
      },
      {
        "id": "v5",
        "x": 6,
        "y": 2,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#555e68",
        "style": "coupe"
      },
      {
        "id": "v6",
        "x": 4,
        "y": 3,
        "length": 3,
        "orientation": "h",
        "dir": "right",
        "color": "#6e7c6d",
        "style": "bus"
      },
      {
        "id": "v7",
        "x": 7,
        "y": 5,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#e5b132",
        "style": "taxi"
      },
      {
        "id": "v8",
        "x": 2,
        "y": 4,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#bf6c5a",
        "style": "sedan"
      },
      {
        "id": "v9",
        "x": 4,
        "y": 6,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#3f5975",
        "style": "sedan"
      },
      {
        "id": "v10",
        "x": 1,
        "y": 6,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#4c8076",
        "style": "suv"
      }
    ]
  },
  {
    "id": 71,
    "name": "Sunset Plaza",
    "difficulty": "Extreme",
    "cols": 7,
    "rows": 8,
    "exits": [
      {
        "dir": "right",
        "index": 4
      },
      {
        "dir": "down",
        "index": 3
      },
      {
        "dir": "down",
        "index": 5
      },
      {
        "dir": "right",
        "index": 1
      },
      {
        "dir": "down",
        "index": 4
      },
      {
        "dir": "down",
        "index": 2
      }
    ],
    "par": 5,
    "vehicles": [
      {
        "id": "hero",
        "x": 0,
        "y": 4,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#e04632",
        "accentColor": "#f8f5ec",
        "style": "hero",
        "isTarget": true
      },
      {
        "id": "v1",
        "x": 3,
        "y": 4,
        "length": 3,
        "orientation": "v",
        "dir": "down",
        "color": "#cf9a36",
        "style": "bus"
      },
      {
        "id": "v2",
        "x": 5,
        "y": 4,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#6c5a74",
        "style": "sedan"
      },
      {
        "id": "v3",
        "x": 0,
        "y": 2,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#555e68",
        "style": "coupe"
      },
      {
        "id": "v4",
        "x": 0,
        "y": 0,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#6e7c6d",
        "style": "van"
      },
      {
        "id": "v5",
        "x": 4,
        "y": 2,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#e5b132",
        "style": "taxi"
      },
      {
        "id": "v6",
        "x": 2,
        "y": 3,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#bf6c5a",
        "style": "sedan"
      },
      {
        "id": "v7",
        "x": 2,
        "y": 4,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#4c8076",
        "style": "suv"
      },
      {
        "id": "v8",
        "x": 1,
        "y": 1,
        "length": 3,
        "orientation": "h",
        "dir": "right",
        "color": "#dedad0",
        "style": "bus"
      }
    ]
  },
  {
    "id": 72,
    "name": "Vault Pass",
    "difficulty": "Extreme",
    "cols": 7,
    "rows": 8,
    "exits": [
      {
        "dir": "right",
        "index": 2
      },
      {
        "dir": "up",
        "index": 3
      },
      {
        "dir": "down",
        "index": 5
      },
      {
        "dir": "left",
        "index": 6
      },
      {
        "dir": "right",
        "index": 6
      },
      {
        "dir": "left",
        "index": 0
      },
      {
        "dir": "up",
        "index": 2
      },
      {
        "dir": "down",
        "index": 4
      },
      {
        "dir": "right",
        "index": 4
      },
      {
        "dir": "up",
        "index": 6
      },
      {
        "dir": "right",
        "index": 0
      },
      {
        "dir": "right",
        "index": 1
      }
    ],
    "par": 11,
    "vehicles": [
      {
        "id": "hero",
        "x": 0,
        "y": 2,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#e04632",
        "accentColor": "#f8f5ec",
        "style": "hero",
        "isTarget": true
      },
      {
        "id": "v1",
        "x": 3,
        "y": 1,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#6c5a74",
        "style": "sedan"
      },
      {
        "id": "v2",
        "x": 5,
        "y": 2,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#dedad0",
        "style": "van"
      },
      {
        "id": "v3",
        "x": 3,
        "y": 6,
        "length": 3,
        "orientation": "h",
        "dir": "left",
        "color": "#555e68",
        "style": "bus"
      },
      {
        "id": "v4",
        "x": 0,
        "y": 5,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#6e7c6d",
        "style": "suv"
      },
      {
        "id": "v5",
        "x": 1,
        "y": 6,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#e5b132",
        "style": "taxi"
      },
      {
        "id": "v6",
        "x": 5,
        "y": 7,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#bf6c5a",
        "style": "sedan"
      },
      {
        "id": "v7",
        "x": 1,
        "y": 0,
        "length": 3,
        "orientation": "h",
        "dir": "right",
        "color": "#3f5975",
        "style": "bus"
      },
      {
        "id": "v8",
        "x": 2,
        "y": 2,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#cf9a36",
        "style": "van"
      },
      {
        "id": "v9",
        "x": 4,
        "y": 2,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#555e68",
        "style": "suv"
      },
      {
        "id": "v10",
        "x": 4,
        "y": 4,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#6e7c6d",
        "style": "van"
      },
      {
        "id": "v11",
        "x": 6,
        "y": 2,
        "length": 3,
        "orientation": "v",
        "dir": "up",
        "color": "#bf6c5a",
        "style": "bus"
      },
      {
        "id": "v12",
        "x": 6,
        "y": 0,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#cf9a36",
        "style": "van"
      },
      {
        "id": "v13",
        "x": 4,
        "y": 0,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#555e68",
        "style": "suv"
      },
      {
        "id": "v14",
        "x": 1,
        "y": 1,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#4f7390",
        "style": "sedan"
      }
    ]
  },
  {
    "id": 73,
    "name": "Bayside Bay",
    "difficulty": "Extreme",
    "cols": 8,
    "rows": 9,
    "exits": [
      {
        "dir": "down",
        "index": 1
      },
      {
        "dir": "left",
        "index": 3
      },
      {
        "dir": "left",
        "index": 5
      },
      {
        "dir": "left",
        "index": 7
      },
      {
        "dir": "up",
        "index": 3
      },
      {
        "dir": "left",
        "index": 1
      },
      {
        "dir": "right",
        "index": 8
      },
      {
        "dir": "left",
        "index": 2
      },
      {
        "dir": "right",
        "index": 4
      }
    ],
    "par": 6,
    "vehicles": [
      {
        "id": "hero",
        "x": 1,
        "y": 0,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#e04632",
        "accentColor": "#f8f5ec",
        "style": "hero",
        "isTarget": true
      },
      {
        "id": "v1",
        "x": 1,
        "y": 3,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#dedad0",
        "style": "sedan"
      },
      {
        "id": "v2",
        "x": 0,
        "y": 5,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#555e68",
        "style": "suv"
      },
      {
        "id": "v3",
        "x": 1,
        "y": 7,
        "length": 3,
        "orientation": "h",
        "dir": "left",
        "color": "#6e7c6d",
        "style": "bus"
      },
      {
        "id": "v4",
        "x": 3,
        "y": 2,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#e5b132",
        "style": "taxi"
      },
      {
        "id": "v5",
        "x": 5,
        "y": 5,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#bf6c5a",
        "style": "sedan"
      },
      {
        "id": "v6",
        "x": 4,
        "y": 1,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#3f5975",
        "style": "sedan"
      },
      {
        "id": "v7",
        "x": 4,
        "y": 8,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#4f7390",
        "style": "coupe"
      },
      {
        "id": "v8",
        "x": 4,
        "y": 4,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#4c8076",
        "style": "sedan"
      },
      {
        "id": "v9",
        "x": 1,
        "y": 2,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#cf9a36",
        "style": "van"
      },
      {
        "id": "v10",
        "x": 1,
        "y": 4,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#6c5a74",
        "style": "coupe"
      }
    ]
  },
  {
    "id": 74,
    "name": "North Core",
    "difficulty": "Extreme",
    "cols": 8,
    "rows": 8,
    "exits": [
      {
        "dir": "down",
        "index": 1
      },
      {
        "dir": "right",
        "index": 3
      },
      {
        "dir": "right",
        "index": 5
      },
      {
        "dir": "left",
        "index": 7
      },
      {
        "dir": "down",
        "index": 2
      },
      {
        "dir": "left",
        "index": 3
      },
      {
        "dir": "left",
        "index": 6
      },
      {
        "dir": "down",
        "index": 3
      }
    ],
    "par": 7,
    "vehicles": [
      {
        "id": "hero",
        "x": 1,
        "y": 0,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#e04632",
        "accentColor": "#f8f5ec",
        "style": "hero",
        "isTarget": true
      },
      {
        "id": "v1",
        "x": 0,
        "y": 3,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#555e68",
        "style": "suv"
      },
      {
        "id": "v2",
        "x": 0,
        "y": 5,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#6e7c6d",
        "style": "suv"
      },
      {
        "id": "v3",
        "x": 1,
        "y": 7,
        "length": 3,
        "orientation": "h",
        "dir": "left",
        "color": "#e5b132",
        "style": "bus"
      },
      {
        "id": "v4",
        "x": 6,
        "y": 1,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#bf6c5a",
        "style": "coupe"
      },
      {
        "id": "v5",
        "x": 0,
        "y": 6,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#3f5975",
        "style": "sedan"
      },
      {
        "id": "v6",
        "x": 2,
        "y": 3,
        "length": 3,
        "orientation": "v",
        "dir": "down",
        "color": "#4f7390",
        "style": "bus"
      },
      {
        "id": "v7",
        "x": 4,
        "y": 3,
        "length": 3,
        "orientation": "h",
        "dir": "left",
        "color": "#4c8076",
        "style": "bus"
      },
      {
        "id": "v8",
        "x": 4,
        "y": 7,
        "length": 3,
        "orientation": "h",
        "dir": "left",
        "color": "#cf9a36",
        "style": "bus"
      },
      {
        "id": "v9",
        "x": 4,
        "y": 6,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#4c8076",
        "style": "sedan"
      },
      {
        "id": "v10",
        "x": 3,
        "y": 5,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#6c5a74",
        "style": "sedan"
      }
    ]
  },
  {
    "id": 75,
    "name": "Harbor Ramp",
    "difficulty": "Extreme",
    "cols": 8,
    "rows": 8,
    "exits": [
      {
        "dir": "right",
        "index": 3
      },
      {
        "dir": "down",
        "index": 3
      },
      {
        "dir": "up",
        "index": 5
      },
      {
        "dir": "down",
        "index": 7
      },
      {
        "dir": "right",
        "index": 6
      },
      {
        "dir": "down",
        "index": 5
      },
      {
        "dir": "left",
        "index": 5
      },
      {
        "dir": "down",
        "index": 4
      }
    ],
    "par": 6,
    "vehicles": [
      {
        "id": "hero",
        "x": 0,
        "y": 3,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#e04632",
        "accentColor": "#f8f5ec",
        "style": "hero",
        "isTarget": true
      },
      {
        "id": "v1",
        "x": 3,
        "y": 3,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#6e7c6d",
        "style": "suv"
      },
      {
        "id": "v2",
        "x": 5,
        "y": 3,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#e5b132",
        "style": "taxi"
      },
      {
        "id": "v3",
        "x": 7,
        "y": 2,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#bf6c5a",
        "style": "sedan"
      },
      {
        "id": "v4",
        "x": 0,
        "y": 7,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#3f5975",
        "style": "suv"
      },
      {
        "id": "v5",
        "x": 0,
        "y": 0,
        "length": 3,
        "orientation": "h",
        "dir": "left",
        "color": "#4f7390",
        "style": "bus"
      },
      {
        "id": "v6",
        "x": 2,
        "y": 6,
        "length": 3,
        "orientation": "h",
        "dir": "right",
        "color": "#4c8076",
        "style": "bus"
      },
      {
        "id": "v7",
        "x": 5,
        "y": 5,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#cf9a36",
        "style": "van"
      },
      {
        "id": "v8",
        "x": 3,
        "y": 5,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#4c8076",
        "style": "suv"
      },
      {
        "id": "v9",
        "x": 4,
        "y": 3,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#cf9a36",
        "style": "van"
      }
    ]
  },
  {
    "id": 76,
    "name": "Terminal Gate",
    "difficulty": "Extreme",
    "cols": 8,
    "rows": 7,
    "exits": [
      {
        "dir": "down",
        "index": 6
      },
      {
        "dir": "right",
        "index": 3
      },
      {
        "dir": "right",
        "index": 5
      },
      {
        "dir": "up",
        "index": 7
      },
      {
        "dir": "left",
        "index": 6
      },
      {
        "dir": "up",
        "index": 2
      },
      {
        "dir": "up",
        "index": 3
      },
      {
        "dir": "down",
        "index": 5
      },
      {
        "dir": "right",
        "index": 4
      }
    ],
    "par": 5,
    "vehicles": [
      {
        "id": "hero",
        "x": 6,
        "y": 0,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#e04632",
        "accentColor": "#f8f5ec",
        "style": "hero",
        "isTarget": true
      },
      {
        "id": "v1",
        "x": 5,
        "y": 3,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#e5b132",
        "style": "taxi"
      },
      {
        "id": "v2",
        "x": 6,
        "y": 5,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#bf6c5a",
        "style": "sedan"
      },
      {
        "id": "v3",
        "x": 7,
        "y": 2,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#3f5975",
        "style": "sedan"
      },
      {
        "id": "v4",
        "x": 4,
        "y": 6,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#4f7390",
        "style": "sedan"
      },
      {
        "id": "v5",
        "x": 2,
        "y": 0,
        "length": 3,
        "orientation": "v",
        "dir": "up",
        "color": "#4c8076",
        "style": "bus"
      },
      {
        "id": "v6",
        "x": 3,
        "y": 3,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#cf9a36",
        "style": "sedan"
      },
      {
        "id": "v7",
        "x": 5,
        "y": 1,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#6c5a74",
        "style": "sedan"
      },
      {
        "id": "v8",
        "x": 1,
        "y": 5,
        "length": 3,
        "orientation": "h",
        "dir": "right",
        "color": "#dedad0",
        "style": "bus"
      },
      {
        "id": "v9",
        "x": 6,
        "y": 4,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#4c8076",
        "style": "suv"
      }
    ]
  },
  {
    "id": 77,
    "name": "Courtyard Hub",
    "difficulty": "Extreme",
    "cols": 8,
    "rows": 8,
    "exits": [
      {
        "dir": "left",
        "index": 6
      },
      {
        "dir": "down",
        "index": 4
      },
      {
        "dir": "up",
        "index": 2
      },
      {
        "dir": "down",
        "index": 0
      },
      {
        "dir": "up",
        "index": 6
      },
      {
        "dir": "left",
        "index": 7
      },
      {
        "dir": "up",
        "index": 0
      },
      {
        "dir": "right",
        "index": 0
      },
      {
        "dir": "left",
        "index": 5
      },
      {
        "dir": "down",
        "index": 5
      }
    ],
    "par": 5,
    "vehicles": [
      {
        "id": "hero",
        "x": 6,
        "y": 6,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#e04632",
        "accentColor": "#f8f5ec",
        "style": "hero",
        "isTarget": true
      },
      {
        "id": "v1",
        "x": 4,
        "y": 6,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#bf6c5a",
        "style": "coupe"
      },
      {
        "id": "v2",
        "x": 2,
        "y": 5,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#3f5975",
        "style": "sedan"
      },
      {
        "id": "v3",
        "x": 6,
        "y": 2,
        "length": 3,
        "orientation": "v",
        "dir": "up",
        "color": "#4c8076",
        "style": "bus"
      },
      {
        "id": "v4",
        "x": 6,
        "y": 7,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#cf9a36",
        "style": "van"
      },
      {
        "id": "v5",
        "x": 0,
        "y": 2,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#6c5a74",
        "style": "sedan"
      },
      {
        "id": "v6",
        "x": 1,
        "y": 0,
        "length": 3,
        "orientation": "h",
        "dir": "right",
        "color": "#dedad0",
        "style": "bus"
      },
      {
        "id": "v7",
        "x": 3,
        "y": 5,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#555e68",
        "style": "coupe"
      },
      {
        "id": "v8",
        "x": 0,
        "y": 5,
        "length": 3,
        "orientation": "v",
        "dir": "down",
        "color": "#4f7390",
        "style": "bus"
      },
      {
        "id": "v9",
        "x": 5,
        "y": 6,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#555e68",
        "style": "suv"
      }
    ]
  },
  {
    "id": 78,
    "name": "Express Jam",
    "difficulty": "Extreme",
    "cols": 8,
    "rows": 7,
    "exits": [
      {
        "dir": "down",
        "index": 6
      },
      {
        "dir": "right",
        "index": 3
      },
      {
        "dir": "right",
        "index": 5
      },
      {
        "dir": "left",
        "index": 1
      },
      {
        "dir": "up",
        "index": 7
      },
      {
        "dir": "up",
        "index": 1
      },
      {
        "dir": "up",
        "index": 2
      },
      {
        "dir": "left",
        "index": 2
      },
      {
        "dir": "right",
        "index": 6
      }
    ],
    "par": 6,
    "vehicles": [
      {
        "id": "hero",
        "x": 6,
        "y": 0,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#e04632",
        "accentColor": "#f8f5ec",
        "style": "hero",
        "isTarget": true
      },
      {
        "id": "v1",
        "x": 6,
        "y": 3,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#3f5975",
        "style": "sedan"
      },
      {
        "id": "v2",
        "x": 2,
        "y": 1,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#4c8076",
        "style": "suv"
      },
      {
        "id": "v3",
        "x": 7,
        "y": 0,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#cf9a36",
        "style": "sedan"
      },
      {
        "id": "v4",
        "x": 4,
        "y": 1,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#6c5a74",
        "style": "coupe"
      },
      {
        "id": "v5",
        "x": 1,
        "y": 0,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#dedad0",
        "style": "van"
      },
      {
        "id": "v6",
        "x": 2,
        "y": 3,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#6e7c6d",
        "style": "suv"
      },
      {
        "id": "v7",
        "x": 6,
        "y": 5,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#4f7390",
        "style": "coupe"
      },
      {
        "id": "v8",
        "x": 6,
        "y": 2,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#4c8076",
        "style": "suv"
      },
      {
        "id": "v9",
        "x": 4,
        "y": 4,
        "length": 3,
        "orientation": "h",
        "dir": "left",
        "color": "#555e68",
        "style": "bus"
      },
      {
        "id": "v10",
        "x": 6,
        "y": 6,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#cf9a36",
        "style": "sedan"
      },
      {
        "id": "v11",
        "x": 0,
        "y": 5,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#6c5a74",
        "style": "coupe"
      }
    ]
  },
  {
    "id": 79,
    "name": "District Ring",
    "difficulty": "Extreme",
    "cols": 8,
    "rows": 7,
    "exits": [
      {
        "dir": "left",
        "index": 4
      },
      {
        "dir": "down",
        "index": 4
      },
      {
        "dir": "down",
        "index": 2
      },
      {
        "dir": "down",
        "index": 0
      },
      {
        "dir": "up",
        "index": 2
      },
      {
        "dir": "left",
        "index": 5
      },
      {
        "dir": "down",
        "index": 6
      },
      {
        "dir": "down",
        "index": 5
      },
      {
        "dir": "left",
        "index": 2
      }
    ],
    "par": 8,
    "vehicles": [
      {
        "id": "hero",
        "x": 6,
        "y": 4,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#e04632",
        "accentColor": "#f8f5ec",
        "style": "hero",
        "isTarget": true
      },
      {
        "id": "v1",
        "x": 4,
        "y": 4,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#4f7390",
        "style": "coupe"
      },
      {
        "id": "v2",
        "x": 2,
        "y": 4,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#4c8076",
        "style": "suv"
      },
      {
        "id": "v3",
        "x": 0,
        "y": 3,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#cf9a36",
        "style": "van"
      },
      {
        "id": "v4",
        "x": 1,
        "y": 3,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#6c5a74",
        "style": "coupe"
      },
      {
        "id": "v5",
        "x": 0,
        "y": 0,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#dedad0",
        "style": "van"
      },
      {
        "id": "v6",
        "x": 2,
        "y": 1,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#555e68",
        "style": "suv"
      },
      {
        "id": "v7",
        "x": 6,
        "y": 0,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#e5b132",
        "style": "taxi"
      },
      {
        "id": "v8",
        "x": 5,
        "y": 5,
        "length": 3,
        "orientation": "h",
        "dir": "left",
        "color": "#6e7c6d",
        "style": "bus"
      },
      {
        "id": "v9",
        "x": 5,
        "y": 3,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#bf6c5a",
        "style": "sedan"
      },
      {
        "id": "v10",
        "x": 0,
        "y": 2,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#3f5975",
        "style": "sedan"
      }
    ]
  },
  {
    "id": 80,
    "name": "Southside Cross",
    "difficulty": "Extreme",
    "cols": 8,
    "rows": 9,
    "exits": [
      {
        "dir": "left",
        "index": 1
      },
      {
        "dir": "down",
        "index": 4
      },
      {
        "dir": "up",
        "index": 2
      },
      {
        "dir": "down",
        "index": 2
      },
      {
        "dir": "down",
        "index": 6
      },
      {
        "dir": "up",
        "index": 5
      },
      {
        "dir": "left",
        "index": 7
      },
      {
        "dir": "up",
        "index": 3
      }
    ],
    "par": 4,
    "vehicles": [
      {
        "id": "hero",
        "x": 6,
        "y": 1,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#e04632",
        "accentColor": "#f8f5ec",
        "style": "hero",
        "isTarget": true
      },
      {
        "id": "v1",
        "x": 4,
        "y": 0,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#4c8076",
        "style": "sedan"
      },
      {
        "id": "v2",
        "x": 2,
        "y": 1,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#cf9a36",
        "style": "van"
      },
      {
        "id": "v3",
        "x": 4,
        "y": 7,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#6c5a74",
        "style": "coupe"
      },
      {
        "id": "v4",
        "x": 2,
        "y": 4,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#dedad0",
        "style": "van"
      },
      {
        "id": "v5",
        "x": 0,
        "y": 7,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#555e68",
        "style": "suv"
      },
      {
        "id": "v6",
        "x": 6,
        "y": 4,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#6e7c6d",
        "style": "van"
      },
      {
        "id": "v7",
        "x": 5,
        "y": 2,
        "length": 3,
        "orientation": "v",
        "dir": "up",
        "color": "#e5b132",
        "style": "bus"
      },
      {
        "id": "v8",
        "x": 2,
        "y": 7,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#bf6c5a",
        "style": "sedan"
      },
      {
        "id": "v9",
        "x": 3,
        "y": 0,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#3f5975",
        "style": "suv"
      }
    ]
  },
  {
    "id": 81,
    "name": "Civic Lock",
    "difficulty": "Extreme",
    "cols": 8,
    "rows": 9,
    "exits": [
      {
        "dir": "left",
        "index": 4
      },
      {
        "dir": "down",
        "index": 4
      },
      {
        "dir": "up",
        "index": 2
      },
      {
        "dir": "up",
        "index": 0
      },
      {
        "dir": "right",
        "index": 3
      },
      {
        "dir": "down",
        "index": 7
      },
      {
        "dir": "up",
        "index": 1
      },
      {
        "dir": "up",
        "index": 7
      },
      {
        "dir": "left",
        "index": 3
      }
    ],
    "par": 5,
    "vehicles": [
      {
        "id": "hero",
        "x": 6,
        "y": 4,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#e04632",
        "accentColor": "#f8f5ec",
        "style": "hero",
        "isTarget": true
      },
      {
        "id": "v1",
        "x": 4,
        "y": 4,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#cf9a36",
        "style": "sedan"
      },
      {
        "id": "v2",
        "x": 2,
        "y": 4,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#6c5a74",
        "style": "sedan"
      },
      {
        "id": "v3",
        "x": 0,
        "y": 4,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#dedad0",
        "style": "sedan"
      },
      {
        "id": "v4",
        "x": 3,
        "y": 3,
        "length": 3,
        "orientation": "h",
        "dir": "right",
        "color": "#555e68",
        "style": "bus"
      },
      {
        "id": "v5",
        "x": 7,
        "y": 6,
        "length": 3,
        "orientation": "v",
        "dir": "down",
        "color": "#6e7c6d",
        "style": "bus"
      },
      {
        "id": "v6",
        "x": 1,
        "y": 1,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#e5b132",
        "style": "taxi"
      },
      {
        "id": "v7",
        "x": 7,
        "y": 1,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#bf6c5a",
        "style": "coupe"
      },
      {
        "id": "v8",
        "x": 2,
        "y": 0,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#3f5975",
        "style": "sedan"
      },
      {
        "id": "v9",
        "x": 0,
        "y": 3,
        "length": 3,
        "orientation": "h",
        "dir": "left",
        "color": "#555e68",
        "style": "bus"
      }
    ]
  },
  {
    "id": 82,
    "name": "Depot Lot",
    "difficulty": "Extreme",
    "cols": 8,
    "rows": 9,
    "exits": [
      {
        "dir": "down",
        "index": 6
      },
      {
        "dir": "left",
        "index": 3
      },
      {
        "dir": "left",
        "index": 5
      },
      {
        "dir": "left",
        "index": 7
      },
      {
        "dir": "right",
        "index": 2
      },
      {
        "dir": "right",
        "index": 3
      },
      {
        "dir": "up",
        "index": 4
      }
    ],
    "par": 7,
    "vehicles": [
      {
        "id": "hero",
        "x": 6,
        "y": 0,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#e04632",
        "accentColor": "#f8f5ec",
        "style": "hero",
        "isTarget": true
      },
      {
        "id": "v1",
        "x": 5,
        "y": 3,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#6c5a74",
        "style": "sedan"
      },
      {
        "id": "v2",
        "x": 5,
        "y": 5,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#dedad0",
        "style": "sedan"
      },
      {
        "id": "v3",
        "x": 5,
        "y": 7,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#555e68",
        "style": "coupe"
      },
      {
        "id": "v4",
        "x": 3,
        "y": 1,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#6e7c6d",
        "style": "van"
      },
      {
        "id": "v5",
        "x": 1,
        "y": 1,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#e5b132",
        "style": "taxi"
      },
      {
        "id": "v6",
        "x": 4,
        "y": 2,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#bf6c5a",
        "style": "coupe"
      },
      {
        "id": "v7",
        "x": 2,
        "y": 4,
        "length": 3,
        "orientation": "v",
        "dir": "up",
        "color": "#3f5975",
        "style": "bus"
      },
      {
        "id": "v8",
        "x": 4,
        "y": 5,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#555e68",
        "style": "coupe"
      },
      {
        "id": "v9",
        "x": 2,
        "y": 3,
        "length": 3,
        "orientation": "h",
        "dir": "right",
        "color": "#bf6c5a",
        "style": "bus"
      },
      {
        "id": "v10",
        "x": 6,
        "y": 2,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#4c8076",
        "style": "sedan"
      }
    ]
  },
  {
    "id": 83,
    "name": "Foundry Turn",
    "difficulty": "Extreme",
    "cols": 8,
    "rows": 7,
    "exits": [
      {
        "dir": "down",
        "index": 6
      },
      {
        "dir": "left",
        "index": 5
      },
      {
        "dir": "left",
        "index": 2
      },
      {
        "dir": "right",
        "index": 6
      },
      {
        "dir": "left",
        "index": 4
      },
      {
        "dir": "right",
        "index": 5
      },
      {
        "dir": "right",
        "index": 0
      },
      {
        "dir": "up",
        "index": 4
      }
    ],
    "par": 6,
    "vehicles": [
      {
        "id": "hero",
        "x": 6,
        "y": 0,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#e04632",
        "accentColor": "#f8f5ec",
        "style": "hero",
        "isTarget": true
      },
      {
        "id": "v1",
        "x": 0,
        "y": 2,
        "length": 3,
        "orientation": "h",
        "dir": "left",
        "color": "#555e68",
        "style": "bus"
      },
      {
        "id": "v2",
        "x": 4,
        "y": 6,
        "length": 3,
        "orientation": "h",
        "dir": "right",
        "color": "#6e7c6d",
        "style": "bus"
      },
      {
        "id": "v3",
        "x": 1,
        "y": 5,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#bf6c5a",
        "style": "coupe"
      },
      {
        "id": "v4",
        "x": 5,
        "y": 4,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#3f5975",
        "style": "sedan"
      },
      {
        "id": "v5",
        "x": 2,
        "y": 0,
        "length": 3,
        "orientation": "h",
        "dir": "right",
        "color": "#4f7390",
        "style": "bus"
      },
      {
        "id": "v6",
        "x": 6,
        "y": 2,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#cf9a36",
        "style": "van"
      },
      {
        "id": "v7",
        "x": 4,
        "y": 4,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#dedad0",
        "style": "van"
      },
      {
        "id": "v8",
        "x": 1,
        "y": 4,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#e5b132",
        "style": "taxi"
      },
      {
        "id": "v9",
        "x": 5,
        "y": 5,
        "length": 3,
        "orientation": "h",
        "dir": "right",
        "color": "#dedad0",
        "style": "bus"
      }
    ]
  },
  {
    "id": 84,
    "name": "Signal Lane",
    "difficulty": "Extreme",
    "cols": 8,
    "rows": 8,
    "exits": [
      {
        "dir": "down",
        "index": 6
      },
      {
        "dir": "right",
        "index": 3
      },
      {
        "dir": "left",
        "index": 5
      },
      {
        "dir": "right",
        "index": 7
      },
      {
        "dir": "left",
        "index": 2
      },
      {
        "dir": "down",
        "index": 3
      },
      {
        "dir": "right",
        "index": 1
      },
      {
        "dir": "left",
        "index": 0
      }
    ],
    "par": 5,
    "vehicles": [
      {
        "id": "hero",
        "x": 6,
        "y": 0,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#e04632",
        "accentColor": "#f8f5ec",
        "style": "hero",
        "isTarget": true
      },
      {
        "id": "v1",
        "x": 6,
        "y": 3,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#555e68",
        "style": "suv"
      },
      {
        "id": "v2",
        "x": 6,
        "y": 5,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#6e7c6d",
        "style": "suv"
      },
      {
        "id": "v3",
        "x": 6,
        "y": 7,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#e5b132",
        "style": "taxi"
      },
      {
        "id": "v4",
        "x": 6,
        "y": 2,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#bf6c5a",
        "style": "coupe"
      },
      {
        "id": "v5",
        "x": 3,
        "y": 4,
        "length": 3,
        "orientation": "v",
        "dir": "down",
        "color": "#3f5975",
        "style": "bus"
      },
      {
        "id": "v6",
        "x": 2,
        "y": 1,
        "length": 3,
        "orientation": "h",
        "dir": "right",
        "color": "#4f7390",
        "style": "bus"
      },
      {
        "id": "v7",
        "x": 1,
        "y": 0,
        "length": 3,
        "orientation": "h",
        "dir": "left",
        "color": "#4c8076",
        "style": "bus"
      },
      {
        "id": "v8",
        "x": 4,
        "y": 0,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#cf9a36",
        "style": "van"
      }
    ]
  },
  {
    "id": 85,
    "name": "Junction Rush",
    "difficulty": "Extreme",
    "cols": 9,
    "rows": 8,
    "exits": [
      {
        "dir": "left",
        "index": 2
      },
      {
        "dir": "up",
        "index": 5
      },
      {
        "dir": "up",
        "index": 3
      },
      {
        "dir": "up",
        "index": 1
      },
      {
        "dir": "down",
        "index": 3
      },
      {
        "dir": "down",
        "index": 7
      },
      {
        "dir": "right",
        "index": 5
      },
      {
        "dir": "right",
        "index": 0
      }
    ],
    "par": 5,
    "vehicles": [
      {
        "id": "hero",
        "x": 7,
        "y": 2,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#e04632",
        "accentColor": "#f8f5ec",
        "style": "hero",
        "isTarget": true
      },
      {
        "id": "v1",
        "x": 5,
        "y": 1,
        "length": 3,
        "orientation": "v",
        "dir": "up",
        "color": "#6e7c6d",
        "style": "bus"
      },
      {
        "id": "v2",
        "x": 3,
        "y": 1,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#e5b132",
        "style": "taxi"
      },
      {
        "id": "v3",
        "x": 1,
        "y": 1,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#bf6c5a",
        "style": "sedan"
      },
      {
        "id": "v4",
        "x": 3,
        "y": 4,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#3f5975",
        "style": "sedan"
      },
      {
        "id": "v5",
        "x": 7,
        "y": 5,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#4f7390",
        "style": "sedan"
      },
      {
        "id": "v6",
        "x": 1,
        "y": 6,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#4c8076",
        "style": "suv"
      },
      {
        "id": "v7",
        "x": 0,
        "y": 4,
        "length": 3,
        "orientation": "h",
        "dir": "left",
        "color": "#cf9a36",
        "style": "bus"
      },
      {
        "id": "v8",
        "x": 4,
        "y": 5,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#6c5a74",
        "style": "coupe"
      },
      {
        "id": "v9",
        "x": 3,
        "y": 0,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#dedad0",
        "style": "sedan"
      }
    ]
  },
  {
    "id": 86,
    "name": "Westbound Yard",
    "difficulty": "Extreme",
    "cols": 8,
    "rows": 7,
    "exits": [
      {
        "dir": "left",
        "index": 5
      },
      {
        "dir": "up",
        "index": 4
      },
      {
        "dir": "down",
        "index": 2
      },
      {
        "dir": "down",
        "index": 0
      },
      {
        "dir": "up",
        "index": 5
      },
      {
        "dir": "up",
        "index": 1
      },
      {
        "dir": "right",
        "index": 2
      },
      {
        "dir": "right",
        "index": 4
      },
      {
        "dir": "left",
        "index": 3
      },
      {
        "dir": "down",
        "index": 5
      }
    ],
    "par": 5,
    "vehicles": [
      {
        "id": "hero",
        "x": 6,
        "y": 5,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#e04632",
        "accentColor": "#f8f5ec",
        "style": "hero",
        "isTarget": true
      },
      {
        "id": "v1",
        "x": 4,
        "y": 4,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#e5b132",
        "style": "taxi"
      },
      {
        "id": "v2",
        "x": 2,
        "y": 5,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#bf6c5a",
        "style": "coupe"
      },
      {
        "id": "v3",
        "x": 0,
        "y": 4,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#3f5975",
        "style": "suv"
      },
      {
        "id": "v4",
        "x": 5,
        "y": 2,
        "length": 3,
        "orientation": "v",
        "dir": "up",
        "color": "#4f7390",
        "style": "bus"
      },
      {
        "id": "v5",
        "x": 1,
        "y": 2,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#4c8076",
        "style": "sedan"
      },
      {
        "id": "v6",
        "x": 2,
        "y": 2,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#cf9a36",
        "style": "sedan"
      },
      {
        "id": "v7",
        "x": 6,
        "y": 2,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#6c5a74",
        "style": "coupe"
      },
      {
        "id": "v8",
        "x": 6,
        "y": 4,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#dedad0",
        "style": "sedan"
      },
      {
        "id": "v9",
        "x": 2,
        "y": 3,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#555e68",
        "style": "suv"
      },
      {
        "id": "v10",
        "x": 5,
        "y": 5,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#4c8076",
        "style": "sedan"
      }
    ]
  },
  {
    "id": 87,
    "name": "Market Deck",
    "difficulty": "Extreme",
    "cols": 8,
    "rows": 7,
    "exits": [
      {
        "dir": "right",
        "index": 5
      },
      {
        "dir": "down",
        "index": 3
      },
      {
        "dir": "down",
        "index": 5
      },
      {
        "dir": "down",
        "index": 7
      },
      {
        "dir": "right",
        "index": 3
      },
      {
        "dir": "down",
        "index": 6
      },
      {
        "dir": "down",
        "index": 4
      },
      {
        "dir": "down",
        "index": 2
      },
      {
        "dir": "up",
        "index": 1
      },
      {
        "dir": "down",
        "index": 0
      },
      {
        "dir": "left",
        "index": 2
      }
    ],
    "par": 8,
    "vehicles": [
      {
        "id": "hero",
        "x": 0,
        "y": 5,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#e04632",
        "accentColor": "#f8f5ec",
        "style": "hero",
        "isTarget": true
      },
      {
        "id": "v1",
        "x": 3,
        "y": 5,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#bf6c5a",
        "style": "coupe"
      },
      {
        "id": "v2",
        "x": 5,
        "y": 5,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#3f5975",
        "style": "sedan"
      },
      {
        "id": "v3",
        "x": 2,
        "y": 3,
        "length": 3,
        "orientation": "h",
        "dir": "right",
        "color": "#4c8076",
        "style": "bus"
      },
      {
        "id": "v4",
        "x": 5,
        "y": 1,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#cf9a36",
        "style": "sedan"
      },
      {
        "id": "v5",
        "x": 5,
        "y": 3,
        "length": 3,
        "orientation": "h",
        "dir": "left",
        "color": "#6c5a74",
        "style": "bus"
      },
      {
        "id": "v6",
        "x": 0,
        "y": 6,
        "length": 3,
        "orientation": "h",
        "dir": "right",
        "color": "#dedad0",
        "style": "bus"
      },
      {
        "id": "v7",
        "x": 6,
        "y": 0,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#555e68",
        "style": "suv"
      },
      {
        "id": "v8",
        "x": 7,
        "y": 4,
        "length": 3,
        "orientation": "v",
        "dir": "down",
        "color": "#4f7390",
        "style": "bus"
      },
      {
        "id": "v9",
        "x": 6,
        "y": 5,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#dedad0",
        "style": "sedan"
      },
      {
        "id": "v10",
        "x": 4,
        "y": 5,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#bf6c5a",
        "style": "sedan"
      },
      {
        "id": "v11",
        "x": 2,
        "y": 4,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#3f5975",
        "style": "sedan"
      },
      {
        "id": "v12",
        "x": 4,
        "y": 0,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#4f7390",
        "style": "coupe"
      },
      {
        "id": "v13",
        "x": 1,
        "y": 1,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#4c8076",
        "style": "suv"
      },
      {
        "id": "v14",
        "x": 3,
        "y": 4,
        "length": 3,
        "orientation": "h",
        "dir": "left",
        "color": "#cf9a36",
        "style": "bus"
      },
      {
        "id": "v15",
        "x": 0,
        "y": 1,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#6c5a74",
        "style": "sedan"
      },
      {
        "id": "v16",
        "x": 0,
        "y": 3,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#dedad0",
        "style": "sedan"
      },
      {
        "id": "v17",
        "x": 2,
        "y": 2,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#555e68",
        "style": "suv"
      },
      {
        "id": "v18",
        "x": 2,
        "y": 1,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#6e7c6d",
        "style": "van"
      },
      {
        "id": "v19",
        "x": 0,
        "y": 0,
        "length": 3,
        "orientation": "h",
        "dir": "right",
        "color": "#e5b132",
        "style": "bus"
      },
      {
        "id": "v20",
        "x": 7,
        "y": 0,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#bf6c5a",
        "style": "coupe"
      }
    ]
  },
  {
    "id": 88,
    "name": "Avenue Row",
    "difficulty": "Extreme",
    "cols": 8,
    "rows": 8,
    "exits": [
      {
        "dir": "left",
        "index": 1
      },
      {
        "dir": "up",
        "index": 4
      },
      {
        "dir": "up",
        "index": 2
      },
      {
        "dir": "up",
        "index": 0
      },
      {
        "dir": "right",
        "index": 2
      },
      {
        "dir": "up",
        "index": 1
      },
      {
        "dir": "right",
        "index": 0
      },
      {
        "dir": "up",
        "index": 5
      },
      {
        "dir": "up",
        "index": 3
      }
    ],
    "par": 7,
    "vehicles": [
      {
        "id": "hero",
        "x": 6,
        "y": 1,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#e04632",
        "accentColor": "#f8f5ec",
        "style": "hero",
        "isTarget": true
      },
      {
        "id": "v1",
        "x": 4,
        "y": 1,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#3f5975",
        "style": "sedan"
      },
      {
        "id": "v2",
        "x": 2,
        "y": 0,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#4f7390",
        "style": "coupe"
      },
      {
        "id": "v3",
        "x": 0,
        "y": 1,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#4c8076",
        "style": "suv"
      },
      {
        "id": "v4",
        "x": 1,
        "y": 2,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#cf9a36",
        "style": "sedan"
      },
      {
        "id": "v5",
        "x": 1,
        "y": 4,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#6c5a74",
        "style": "coupe"
      },
      {
        "id": "v6",
        "x": 7,
        "y": 4,
        "length": 3,
        "orientation": "v",
        "dir": "down",
        "color": "#dedad0",
        "style": "bus"
      },
      {
        "id": "v7",
        "x": 5,
        "y": 0,
        "length": 3,
        "orientation": "h",
        "dir": "right",
        "color": "#555e68",
        "style": "bus"
      },
      {
        "id": "v8",
        "x": 5,
        "y": 1,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#4c8076",
        "style": "suv"
      },
      {
        "id": "v9",
        "x": 3,
        "y": 1,
        "length": 3,
        "orientation": "v",
        "dir": "up",
        "color": "#cf9a36",
        "style": "bus"
      }
    ]
  },
  {
    "id": 89,
    "name": "Grand Block",
    "difficulty": "Extreme",
    "cols": 7,
    "rows": 8,
    "exits": [
      {
        "dir": "left",
        "index": 2
      },
      {
        "dir": "up",
        "index": 3
      },
      {
        "dir": "down",
        "index": 1
      },
      {
        "dir": "right",
        "index": 1
      },
      {
        "dir": "down",
        "index": 2
      },
      {
        "dir": "left",
        "index": 0
      },
      {
        "dir": "down",
        "index": 4
      }
    ],
    "par": 6,
    "vehicles": [
      {
        "id": "hero",
        "x": 5,
        "y": 2,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#e04632",
        "accentColor": "#f8f5ec",
        "style": "hero",
        "isTarget": true
      },
      {
        "id": "v1",
        "x": 3,
        "y": 1,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#4f7390",
        "style": "coupe"
      },
      {
        "id": "v2",
        "x": 1,
        "y": 1,
        "length": 3,
        "orientation": "v",
        "dir": "down",
        "color": "#4c8076",
        "style": "bus"
      },
      {
        "id": "v3",
        "x": 4,
        "y": 1,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#cf9a36",
        "style": "sedan"
      },
      {
        "id": "v4",
        "x": 1,
        "y": 6,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#6c5a74",
        "style": "coupe"
      },
      {
        "id": "v5",
        "x": 2,
        "y": 3,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#dedad0",
        "style": "van"
      },
      {
        "id": "v6",
        "x": 0,
        "y": 0,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#555e68",
        "style": "coupe"
      },
      {
        "id": "v7",
        "x": 4,
        "y": 5,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#6e7c6d",
        "style": "van"
      },
      {
        "id": "v8",
        "x": 4,
        "y": 2,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#e5b132",
        "style": "taxi"
      },
      {
        "id": "v9",
        "x": 1,
        "y": 4,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#4c8076",
        "style": "suv"
      }
    ]
  },
  {
    "id": 90,
    "name": "Alley Switch",
    "difficulty": "Extreme",
    "cols": 8,
    "rows": 7,
    "exits": [
      {
        "dir": "right",
        "index": 4
      },
      {
        "dir": "down",
        "index": 3
      },
      {
        "dir": "down",
        "index": 5
      },
      {
        "dir": "down",
        "index": 7
      },
      {
        "dir": "right",
        "index": 3
      },
      {
        "dir": "right",
        "index": 0
      },
      {
        "dir": "left",
        "index": 2
      },
      {
        "dir": "left",
        "index": 6
      },
      {
        "dir": "right",
        "index": 1
      },
      {
        "dir": "left",
        "index": 1
      },
      {
        "dir": "down",
        "index": 2
      }
    ],
    "par": 6,
    "vehicles": [
      {
        "id": "hero",
        "x": 0,
        "y": 4,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#e04632",
        "accentColor": "#f8f5ec",
        "style": "hero",
        "isTarget": true
      },
      {
        "id": "v1",
        "x": 3,
        "y": 4,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#4c8076",
        "style": "suv"
      },
      {
        "id": "v2",
        "x": 5,
        "y": 4,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#cf9a36",
        "style": "van"
      },
      {
        "id": "v3",
        "x": 7,
        "y": 4,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#6c5a74",
        "style": "sedan"
      },
      {
        "id": "v4",
        "x": 6,
        "y": 3,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#dedad0",
        "style": "van"
      },
      {
        "id": "v5",
        "x": 6,
        "y": 0,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#555e68",
        "style": "coupe"
      },
      {
        "id": "v6",
        "x": 2,
        "y": 2,
        "length": 3,
        "orientation": "h",
        "dir": "left",
        "color": "#6e7c6d",
        "style": "bus"
      },
      {
        "id": "v7",
        "x": 4,
        "y": 6,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#e5b132",
        "style": "taxi"
      },
      {
        "id": "v8",
        "x": 1,
        "y": 1,
        "length": 3,
        "orientation": "h",
        "dir": "left",
        "color": "#bf6c5a",
        "style": "bus"
      },
      {
        "id": "v9",
        "x": 4,
        "y": 1,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#3f5975",
        "style": "suv"
      },
      {
        "id": "v10",
        "x": 2,
        "y": 4,
        "length": 3,
        "orientation": "v",
        "dir": "down",
        "color": "#555e68",
        "style": "bus"
      }
    ]
  },
  {
    "id": 91,
    "name": "Morning Plaza",
    "difficulty": "Extreme",
    "cols": 7,
    "rows": 8,
    "exits": [
      {
        "dir": "right",
        "index": 6
      },
      {
        "dir": "down",
        "index": 3
      },
      {
        "dir": "up",
        "index": 5
      },
      {
        "dir": "down",
        "index": 4
      },
      {
        "dir": "left",
        "index": 4
      },
      {
        "dir": "down",
        "index": 6
      },
      {
        "dir": "down",
        "index": 1
      },
      {
        "dir": "right",
        "index": 5
      }
    ],
    "par": 5,
    "vehicles": [
      {
        "id": "hero",
        "x": 0,
        "y": 6,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#e04632",
        "accentColor": "#f8f5ec",
        "style": "hero",
        "isTarget": true
      },
      {
        "id": "v1",
        "x": 3,
        "y": 6,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#cf9a36",
        "style": "sedan"
      },
      {
        "id": "v2",
        "x": 5,
        "y": 6,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#6c5a74",
        "style": "coupe"
      },
      {
        "id": "v3",
        "x": 4,
        "y": 1,
        "length": 3,
        "orientation": "v",
        "dir": "down",
        "color": "#dedad0",
        "style": "bus"
      },
      {
        "id": "v4",
        "x": 0,
        "y": 4,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#555e68",
        "style": "suv"
      },
      {
        "id": "v5",
        "x": 6,
        "y": 2,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#e5b132",
        "style": "taxi"
      },
      {
        "id": "v6",
        "x": 1,
        "y": 3,
        "length": 3,
        "orientation": "h",
        "dir": "left",
        "color": "#bf6c5a",
        "style": "bus"
      },
      {
        "id": "v7",
        "x": 1,
        "y": 0,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#3f5975",
        "style": "sedan"
      },
      {
        "id": "v8",
        "x": 0,
        "y": 5,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#4f7390",
        "style": "coupe"
      },
      {
        "id": "v9",
        "x": 3,
        "y": 4,
        "length": 3,
        "orientation": "h",
        "dir": "left",
        "color": "#6e7c6d",
        "style": "bus"
      },
      {
        "id": "v10",
        "x": 6,
        "y": 6,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#6c5a74",
        "style": "sedan"
      }
    ]
  },
  {
    "id": 92,
    "name": "Central Pass",
    "difficulty": "Extreme",
    "cols": 7,
    "rows": 8,
    "exits": [
      {
        "dir": "down",
        "index": 5
      },
      {
        "dir": "left",
        "index": 3
      },
      {
        "dir": "right",
        "index": 5
      },
      {
        "dir": "right",
        "index": 7
      },
      {
        "dir": "down",
        "index": 4
      },
      {
        "dir": "up",
        "index": 0
      },
      {
        "dir": "down",
        "index": 0
      },
      {
        "dir": "left",
        "index": 2
      },
      {
        "dir": "up",
        "index": 4
      }
    ],
    "par": 6,
    "vehicles": [
      {
        "id": "hero",
        "x": 5,
        "y": 0,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#e04632",
        "accentColor": "#f8f5ec",
        "style": "hero",
        "isTarget": true
      },
      {
        "id": "v1",
        "x": 5,
        "y": 3,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#6c5a74",
        "style": "coupe"
      },
      {
        "id": "v2",
        "x": 5,
        "y": 5,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#dedad0",
        "style": "sedan"
      },
      {
        "id": "v3",
        "x": 5,
        "y": 7,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#555e68",
        "style": "suv"
      },
      {
        "id": "v4",
        "x": 4,
        "y": 6,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#6e7c6d",
        "style": "suv"
      },
      {
        "id": "v5",
        "x": 0,
        "y": 1,
        "length": 3,
        "orientation": "v",
        "dir": "up",
        "color": "#e5b132",
        "style": "bus"
      },
      {
        "id": "v6",
        "x": 0,
        "y": 4,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#bf6c5a",
        "style": "coupe"
      },
      {
        "id": "v7",
        "x": 3,
        "y": 5,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#3f5975",
        "style": "sedan"
      },
      {
        "id": "v8",
        "x": 5,
        "y": 2,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#4c8076",
        "style": "suv"
      },
      {
        "id": "v9",
        "x": 4,
        "y": 2,
        "length": 3,
        "orientation": "v",
        "dir": "up",
        "color": "#6c5a74",
        "style": "bus"
      }
    ]
  },
  {
    "id": 93,
    "name": "Crosswalk Bay",
    "difficulty": "Extreme",
    "cols": 7,
    "rows": 8,
    "exits": [
      {
        "dir": "down",
        "index": 5
      },
      {
        "dir": "left",
        "index": 3
      },
      {
        "dir": "left",
        "index": 5
      },
      {
        "dir": "right",
        "index": 7
      },
      {
        "dir": "right",
        "index": 2
      },
      {
        "dir": "right",
        "index": 6
      },
      {
        "dir": "up",
        "index": 6
      }
    ],
    "par": 4,
    "vehicles": [
      {
        "id": "hero",
        "x": 5,
        "y": 0,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#e04632",
        "accentColor": "#f8f5ec",
        "style": "hero",
        "isTarget": true
      },
      {
        "id": "v1",
        "x": 4,
        "y": 3,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#dedad0",
        "style": "sedan"
      },
      {
        "id": "v2",
        "x": 5,
        "y": 5,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#555e68",
        "style": "suv"
      },
      {
        "id": "v3",
        "x": 5,
        "y": 7,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#6e7c6d",
        "style": "van"
      },
      {
        "id": "v4",
        "x": 2,
        "y": 2,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#e5b132",
        "style": "taxi"
      },
      {
        "id": "v5",
        "x": 1,
        "y": 6,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#bf6c5a",
        "style": "coupe"
      },
      {
        "id": "v6",
        "x": 1,
        "y": 0,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#3f5975",
        "style": "suv"
      },
      {
        "id": "v7",
        "x": 6,
        "y": 1,
        "length": 3,
        "orientation": "v",
        "dir": "up",
        "color": "#4f7390",
        "style": "bus"
      },
      {
        "id": "v8",
        "x": 0,
        "y": 4,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#4c8076",
        "style": "suv"
      }
    ]
  },
  {
    "id": 94,
    "name": "Union Core",
    "difficulty": "Extreme",
    "cols": 7,
    "rows": 8,
    "exits": [
      {
        "dir": "right",
        "index": 4
      },
      {
        "dir": "up",
        "index": 3
      },
      {
        "dir": "down",
        "index": 5
      },
      {
        "dir": "right",
        "index": 7
      },
      {
        "dir": "up",
        "index": 2
      },
      {
        "dir": "right",
        "index": 0
      },
      {
        "dir": "right",
        "index": 6
      },
      {
        "dir": "left",
        "index": 5
      }
    ],
    "par": 5,
    "vehicles": [
      {
        "id": "hero",
        "x": 0,
        "y": 4,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#e04632",
        "accentColor": "#f8f5ec",
        "style": "hero",
        "isTarget": true
      },
      {
        "id": "v1",
        "x": 3,
        "y": 4,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#555e68",
        "style": "coupe"
      },
      {
        "id": "v2",
        "x": 5,
        "y": 4,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#6e7c6d",
        "style": "suv"
      },
      {
        "id": "v3",
        "x": 1,
        "y": 7,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#e5b132",
        "style": "taxi"
      },
      {
        "id": "v4",
        "x": 2,
        "y": 2,
        "length": 3,
        "orientation": "v",
        "dir": "up",
        "color": "#bf6c5a",
        "style": "bus"
      },
      {
        "id": "v5",
        "x": 0,
        "y": 0,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#3f5975",
        "style": "suv"
      },
      {
        "id": "v6",
        "x": 2,
        "y": 6,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#4f7390",
        "style": "sedan"
      },
      {
        "id": "v7",
        "x": 4,
        "y": 0,
        "length": 3,
        "orientation": "h",
        "dir": "right",
        "color": "#4c8076",
        "style": "bus"
      },
      {
        "id": "v8",
        "x": 0,
        "y": 5,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#cf9a36",
        "style": "sedan"
      },
      {
        "id": "v9",
        "x": 6,
        "y": 4,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#e5b132",
        "style": "taxi"
      }
    ]
  },
  {
    "id": 95,
    "name": "Transit Ramp",
    "difficulty": "Extreme",
    "cols": 8,
    "rows": 8,
    "exits": [
      {
        "dir": "up",
        "index": 6
      },
      {
        "dir": "left",
        "index": 4
      },
      {
        "dir": "right",
        "index": 0
      },
      {
        "dir": "right",
        "index": 2
      },
      {
        "dir": "left",
        "index": 3
      },
      {
        "dir": "left",
        "index": 7
      },
      {
        "dir": "up",
        "index": 1
      }
    ],
    "par": 6,
    "vehicles": [
      {
        "id": "hero",
        "x": 6,
        "y": 6,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#e04632",
        "accentColor": "#f8f5ec",
        "style": "hero",
        "isTarget": true
      },
      {
        "id": "v1",
        "x": 6,
        "y": 4,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#6e7c6d",
        "style": "van"
      },
      {
        "id": "v2",
        "x": 6,
        "y": 0,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#e5b132",
        "style": "taxi"
      },
      {
        "id": "v3",
        "x": 3,
        "y": 4,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#3f5975",
        "style": "sedan"
      },
      {
        "id": "v4",
        "x": 5,
        "y": 4,
        "length": 3,
        "orientation": "v",
        "dir": "down",
        "color": "#4c8076",
        "style": "bus"
      },
      {
        "id": "v5",
        "x": 6,
        "y": 2,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#cf9a36",
        "style": "sedan"
      },
      {
        "id": "v6",
        "x": 1,
        "y": 2,
        "length": 3,
        "orientation": "h",
        "dir": "right",
        "color": "#bf6c5a",
        "style": "bus"
      },
      {
        "id": "v7",
        "x": 1,
        "y": 3,
        "length": 3,
        "orientation": "h",
        "dir": "left",
        "color": "#4f7390",
        "style": "bus"
      },
      {
        "id": "v8",
        "x": 4,
        "y": 7,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#6c5a74",
        "style": "sedan"
      },
      {
        "id": "v9",
        "x": 1,
        "y": 5,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#6e7c6d",
        "style": "suv"
      }
    ]
  },
  {
    "id": 96,
    "name": "Corner Gate",
    "difficulty": "Extreme",
    "cols": 9,
    "rows": 8,
    "exits": [
      {
        "dir": "up",
        "index": 7
      },
      {
        "dir": "right",
        "index": 4
      },
      {
        "dir": "right",
        "index": 2
      },
      {
        "dir": "right",
        "index": 0
      },
      {
        "dir": "up",
        "index": 1
      },
      {
        "dir": "down",
        "index": 5
      },
      {
        "dir": "up",
        "index": 6
      },
      {
        "dir": "right",
        "index": 6
      }
    ],
    "par": 4,
    "vehicles": [
      {
        "id": "hero",
        "x": 7,
        "y": 6,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#e04632",
        "accentColor": "#f8f5ec",
        "style": "hero",
        "isTarget": true
      },
      {
        "id": "v1",
        "x": 7,
        "y": 4,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#e5b132",
        "style": "taxi"
      },
      {
        "id": "v2",
        "x": 7,
        "y": 2,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#bf6c5a",
        "style": "sedan"
      },
      {
        "id": "v3",
        "x": 6,
        "y": 0,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#3f5975",
        "style": "suv"
      },
      {
        "id": "v4",
        "x": 1,
        "y": 1,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#4f7390",
        "style": "sedan"
      },
      {
        "id": "v5",
        "x": 0,
        "y": 1,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#4c8076",
        "style": "suv"
      },
      {
        "id": "v6",
        "x": 5,
        "y": 0,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#cf9a36",
        "style": "sedan"
      },
      {
        "id": "v7",
        "x": 6,
        "y": 3,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#dedad0",
        "style": "sedan"
      },
      {
        "id": "v8",
        "x": 3,
        "y": 2,
        "length": 3,
        "orientation": "v",
        "dir": "down",
        "color": "#6c5a74",
        "style": "bus"
      },
      {
        "id": "v9",
        "x": 0,
        "y": 6,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#dedad0",
        "style": "van"
      }
    ]
  },
  {
    "id": 97,
    "name": "Eastbound Hub",
    "difficulty": "Extreme",
    "cols": 9,
    "rows": 8,
    "exits": [
      {
        "dir": "left",
        "index": 3
      },
      {
        "dir": "down",
        "index": 5
      },
      {
        "dir": "down",
        "index": 3
      },
      {
        "dir": "up",
        "index": 1
      },
      {
        "dir": "right",
        "index": 7
      },
      {
        "dir": "down",
        "index": 7
      },
      {
        "dir": "down",
        "index": 8
      },
      {
        "dir": "left",
        "index": 7
      },
      {
        "dir": "up",
        "index": 6
      }
    ],
    "par": 6,
    "vehicles": [
      {
        "id": "hero",
        "x": 7,
        "y": 3,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#e04632",
        "accentColor": "#f8f5ec",
        "style": "hero",
        "isTarget": true
      },
      {
        "id": "v1",
        "x": 5,
        "y": 3,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#bf6c5a",
        "style": "coupe"
      },
      {
        "id": "v2",
        "x": 3,
        "y": 2,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#3f5975",
        "style": "sedan"
      },
      {
        "id": "v3",
        "x": 1,
        "y": 3,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#4f7390",
        "style": "sedan"
      },
      {
        "id": "v4",
        "x": 3,
        "y": 7,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#4c8076",
        "style": "sedan"
      },
      {
        "id": "v5",
        "x": 7,
        "y": 4,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#cf9a36",
        "style": "van"
      },
      {
        "id": "v6",
        "x": 2,
        "y": 5,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#6c5a74",
        "style": "sedan"
      },
      {
        "id": "v7",
        "x": 8,
        "y": 0,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#dedad0",
        "style": "van"
      },
      {
        "id": "v8",
        "x": 5,
        "y": 7,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#555e68",
        "style": "suv"
      },
      {
        "id": "v9",
        "x": 4,
        "y": 0,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#6e7c6d",
        "style": "van"
      },
      {
        "id": "v10",
        "x": 6,
        "y": 3,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#6c5a74",
        "style": "sedan"
      }
    ]
  },
  {
    "id": 98,
    "name": "Midtown Jam",
    "difficulty": "Extreme",
    "cols": 7,
    "rows": 8,
    "exits": [
      {
        "dir": "right",
        "index": 2
      },
      {
        "dir": "up",
        "index": 3
      },
      {
        "dir": "down",
        "index": 5
      },
      {
        "dir": "left",
        "index": 7
      },
      {
        "dir": "left",
        "index": 6
      },
      {
        "dir": "right",
        "index": 0
      },
      {
        "dir": "right",
        "index": 5
      },
      {
        "dir": "left",
        "index": 4
      },
      {
        "dir": "up",
        "index": 2
      }
    ],
    "par": 6,
    "vehicles": [
      {
        "id": "hero",
        "x": 0,
        "y": 2,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#e04632",
        "accentColor": "#f8f5ec",
        "style": "hero",
        "isTarget": true
      },
      {
        "id": "v1",
        "x": 3,
        "y": 1,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#3f5975",
        "style": "suv"
      },
      {
        "id": "v2",
        "x": 5,
        "y": 1,
        "length": 3,
        "orientation": "v",
        "dir": "down",
        "color": "#4f7390",
        "style": "bus"
      },
      {
        "id": "v3",
        "x": 3,
        "y": 7,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#4c8076",
        "style": "suv"
      },
      {
        "id": "v4",
        "x": 4,
        "y": 6,
        "length": 3,
        "orientation": "h",
        "dir": "left",
        "color": "#cf9a36",
        "style": "bus"
      },
      {
        "id": "v5",
        "x": 3,
        "y": 4,
        "length": 3,
        "orientation": "v",
        "dir": "up",
        "color": "#6c5a74",
        "style": "bus"
      },
      {
        "id": "v6",
        "x": 2,
        "y": 0,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#dedad0",
        "style": "sedan"
      },
      {
        "id": "v7",
        "x": 1,
        "y": 5,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#555e68",
        "style": "suv"
      },
      {
        "id": "v8",
        "x": 0,
        "y": 4,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#6e7c6d",
        "style": "van"
      },
      {
        "id": "v9",
        "x": 5,
        "y": 0,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#e5b132",
        "style": "taxi"
      },
      {
        "id": "v10",
        "x": 2,
        "y": 2,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#4c8076",
        "style": "suv"
      }
    ]
  },
  {
    "id": 99,
    "name": "Plaza Ring",
    "difficulty": "Extreme",
    "cols": 7,
    "rows": 8,
    "exits": [
      {
        "dir": "up",
        "index": 5
      },
      {
        "dir": "left",
        "index": 4
      },
      {
        "dir": "left",
        "index": 2
      },
      {
        "dir": "right",
        "index": 0
      },
      {
        "dir": "right",
        "index": 4
      },
      {
        "dir": "right",
        "index": 7
      },
      {
        "dir": "down",
        "index": 2
      },
      {
        "dir": "right",
        "index": 2
      },
      {
        "dir": "right",
        "index": 1
      },
      {
        "dir": "right",
        "index": 5
      },
      {
        "dir": "down",
        "index": 4
      }
    ],
    "par": 9,
    "vehicles": [
      {
        "id": "hero",
        "x": 5,
        "y": 6,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#e04632",
        "accentColor": "#f8f5ec",
        "style": "hero",
        "isTarget": true
      },
      {
        "id": "v1",
        "x": 4,
        "y": 4,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#4f7390",
        "style": "sedan"
      },
      {
        "id": "v2",
        "x": 5,
        "y": 2,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#4c8076",
        "style": "sedan"
      },
      {
        "id": "v3",
        "x": 5,
        "y": 0,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#cf9a36",
        "style": "sedan"
      },
      {
        "id": "v4",
        "x": 0,
        "y": 2,
        "length": 3,
        "orientation": "h",
        "dir": "right",
        "color": "#6c5a74",
        "style": "bus"
      },
      {
        "id": "v5",
        "x": 0,
        "y": 4,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#dedad0",
        "style": "sedan"
      },
      {
        "id": "v6",
        "x": 2,
        "y": 4,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#6e7c6d",
        "style": "van"
      },
      {
        "id": "v7",
        "x": 5,
        "y": 1,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#cf9a36",
        "style": "sedan"
      },
      {
        "id": "v8",
        "x": 3,
        "y": 4,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#6c5a74",
        "style": "sedan"
      },
      {
        "id": "v9",
        "x": 5,
        "y": 5,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#dedad0",
        "style": "van"
      },
      {
        "id": "v10",
        "x": 2,
        "y": 7,
        "length": 3,
        "orientation": "h",
        "dir": "right",
        "color": "#555e68",
        "style": "bus"
      },
      {
        "id": "v11",
        "x": 4,
        "y": 2,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#e5b132",
        "style": "taxi"
      }
    ]
  },
  {
    "id": 100,
    "name": "Summit Cross",
    "difficulty": "Extreme",
    "cols": 8,
    "rows": 8,
    "exits": [
      {
        "dir": "right",
        "index": 5
      },
      {
        "dir": "down",
        "index": 3
      },
      {
        "dir": "down",
        "index": 5
      },
      {
        "dir": "up",
        "index": 7
      },
      {
        "dir": "left",
        "index": 7
      },
      {
        "dir": "left",
        "index": 4
      },
      {
        "dir": "up",
        "index": 3
      },
      {
        "dir": "down",
        "index": 2
      }
    ],
    "par": 6,
    "vehicles": [
      {
        "id": "hero",
        "x": 0,
        "y": 5,
        "length": 2,
        "orientation": "h",
        "dir": "right",
        "color": "#e04632",
        "accentColor": "#f8f5ec",
        "style": "hero",
        "isTarget": true
      },
      {
        "id": "v1",
        "x": 3,
        "y": 4,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#4c8076",
        "style": "sedan"
      },
      {
        "id": "v2",
        "x": 5,
        "y": 5,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#cf9a36",
        "style": "sedan"
      },
      {
        "id": "v3",
        "x": 7,
        "y": 5,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#6c5a74",
        "style": "coupe"
      },
      {
        "id": "v4",
        "x": 6,
        "y": 1,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#555e68",
        "style": "suv"
      },
      {
        "id": "v5",
        "x": 1,
        "y": 4,
        "length": 2,
        "orientation": "h",
        "dir": "left",
        "color": "#6e7c6d",
        "style": "suv"
      },
      {
        "id": "v6",
        "x": 3,
        "y": 1,
        "length": 2,
        "orientation": "v",
        "dir": "up",
        "color": "#e5b132",
        "style": "taxi"
      },
      {
        "id": "v7",
        "x": 2,
        "y": 7,
        "length": 3,
        "orientation": "h",
        "dir": "left",
        "color": "#dedad0",
        "style": "bus"
      },
      {
        "id": "v8",
        "x": 2,
        "y": 5,
        "length": 2,
        "orientation": "v",
        "dir": "down",
        "color": "#bf6c5a",
        "style": "coupe"
      }
    ]
  }
];
