// Icon paths from the project site icon registry. Button variants come from site-design CSS.
window.ParkingSite = (() => {
const icons={"share": {"source": "material-symbols", "style": "sharp", "viewBox": "0 -960 960 960", "path": "M160-40v-600h200v80H240v440h480v-440H600v-80h200v600H160Zm280-280v-447l-64 64-56-57 160-160 160 160-56 57-64-64v447h-80Z"}, "bookmark": {"source": "material-symbols", "style": "sharp", "viewBox": "0 -960 960 960", "path": "M200-120v-720h560v720L480-240 200-120Zm80-122 200-86 200 86v-518H280v518Zm0-518h400-400Z"}, "bookmark-filled": {"source": "material-symbols", "style": "filled", "viewBox": "0 -960 960 960", "path": "M200-120v-640q0-33 23.5-56.5T280-840h400q33 0 56.5 23.5T760-760v640L480-240 200-120Z"}, "directions": {"source": "material-symbols", "style": "outlined", "viewBox": "0 -960 960 960", "path": "M320-360h80v-120h140v100l140-140-140-140v100H360q-17 0-28.5 11.5T320-520v160ZM480-80q-15 0-29.5-6T424-104L104-424q-12-12-18-26.5T80-480q0-15 6-29.5t18-26.5l320-320q12-12 26.5-18t29.5-6q15 0 29.5 6t26.5 18l320 320q12 12 18 26.5t6 29.5q0 15-6 29.5T856-424L536-104q-12 12-26.5 18T480-80ZM320-320l160 160 320-320-320-320-320 320 160 160Zm160-160Z"}, "close": {"source": "material-symbols", "style": "sharp", "viewBox": "0 -960 960 960", "path": "m256-200-56-56 224-224-224-224 56-56 224 224 224-224 56 56-224 224 224 224-56 56-224-224-224 224Z"}, "check": {"source": "framer", "style": "custom", "viewBox": "0 0 16 16", "path": "M3.25 8.25 6.5 11.5 12.75 4.75"}, "star": {"source": "material-symbols", "style": "sharp-filled", "viewBox": "0 -960 960 960", "path": "m233-120 65-281L80-590l288-25 112-265 112 265 288 25-218 189 65 281-247-149-247 149Z"}, "overnight": {"source": "material-symbols", "style": "sharp", "viewBox": "0 -960 960 960", "path": "M524-40q-84 0-157.5-32t-128-86.5Q184-213 152-286.5T120-444q0-146 93-257.5T450-840q-18 99 11 193.5T561-481q71 71 165.5 100T920-370q-26 144-138 237T524-40Zm0-80q88 0 163-44t118-121q-86-8-163-43.5T504-425q-61-61-97-138t-43-163q-77 43-120.5 118.5T200-444q0 135 94.5 229.5T524-120Zm-20-305Z"}, "local-parking": {"source": "material-symbols", "style": "sharp", "viewBox": "0 -960 960 960", "path": "M240-120v-720h280q100 0 170 70t70 170q0 100-70 170t-170 70H400v240H240Zm160-400h128q33 0 56.5-23.5T608-600q0-33-23.5-56.5T528-680H400v160Z"}, "facility": {"source": "material-symbols", "style": "sharp", "viewBox": "0 -960 960 960", "path": "M480-480q33 0 56.5-23.5T560-560q0-33-23.5-56.5T480-640q-33 0-56.5 23.5T400-560q0 33 23.5 56.5T480-480Zm0 294q122-112 181-203.5T720-552q0-109-69.5-178.5T480-800q-101 0-170.5 69.5T240-552q0 71 59 162.5T480-186Zm0 106Q319-217 239.5-334.5T160-552q0-150 96.5-239T480-880q127 0 223.5 89T800-552q0 100-79.5 217.5T480-80Zm0-480Z"}, "verified": {"source": "design-canvas", "style": "filled", "viewBox": "0 0 16 16", "path": "M14 3.36c0-.27-.18-.53-.45-.53h-.54s-1.16 0-2.33-.53C9.43 1.95 8.63 1.33 8.63 1.33l-.36-.26a.66.66 0 0 0-.63 0l-.27.26s-.8.53-2.06 1.06c-1.16.44-2.24.53-2.33.53h-.54c-.27 0-.45.26-.45.53v5.38c0 1.41.81 2.91 2.15 4.23C5.4 14.29 6.93 15 8 15s2.6-.7 3.85-1.94C13.28 11.74 14 10.24 14 8.83V3.36Zm-2.96 3.35-3.31 3.26a.7.7 0 0 1-.9 0L5.22 8.3a.64.64 0 0 1 0-.88c.27-.27.63-.27.9 0l1.16 1.15 2.87-2.82c.27-.27.63-.27.9 0 .17.18.17.53 0 .96Z"}, "shower": {"source": "material-symbols", "style": "sharp", "viewBox": "0 -960 960 960", "path": "M320-240q-17 0-28.5-11.5T280-280q0-17 11.5-28.5T320-320q17 0 28.5 11.5T360-280q0 17-11.5 28.5T320-240Zm160 0q-17 0-28.5-11.5T440-280q0-17 11.5-28.5T480-320q17 0 28.5 11.5T520-280q0 17-11.5 28.5T480-240Zm160 0q-17 0-28.5-11.5T600-280q0-17 11.5-28.5T640-320q17 0 28.5 11.5T680-280q0 17-11.5 28.5T640-240ZM200-400v-80q0-106 68-184t172-92v-84h80v84q104 14 172 92t68 184v80H200Zm80-80h400q0-83-58.5-141.5T480-680q-83 0-141.5 58.5T280-480Zm40 360q-17 0-28.5-11.5T280-160q0-17 11.5-28.5T320-200q17 0 28.5 11.5T360-160q0 17-11.5 28.5T320-120Zm160 0q-17 0-28.5-11.5T440-160q0-17 11.5-28.5T480-200q17 0 28.5 11.5T520-160q0 17-11.5 28.5T480-120Zm160 0q-17 0-28.5-11.5T600-160q0-17 11.5-28.5T640-200q17 0 28.5 11.5T680-160q0 17-11.5 28.5T640-120ZM480-480Z"}, "wifi": {"source": "material-symbols", "style": "outlined", "viewBox": "0 -960 960 960", "path": "M480-120q-42 0-71-29t-29-71q0-42 29-71t71-29q42 0 71 29t29 71q0 42-29 71t-71 29ZM254-346l-84-86q59-59 138.5-93.5T480-560q92 0 171.5 35T790-430l-84 84q-44-44-102-69t-124-25q-66 0-124 25t-102 69ZM84-516 0-600q92-94 215-147t265-53q142 0 265 53t215 147l-84 84q-77-77-178.5-120.5T480-680q-116 0-217.5 43.5T84-516Z"}, "local-laundry-service": {"source": "material-symbols", "style": "outlined", "viewBox": "0 -960 960 960", "path": "M240-80q-33 0-56.5-23.5T160-160v-640q0-33 23.5-56.5T240-880h480q33 0 56.5 23.5T800-800v640q0 33-23.5 56.5T720-80H240Zm0-80h480v-640H240v640Zm240-40q83 0 141.5-58.5T680-400q0-83-58.5-141.5T480-600q-83 0-141.5 58.5T280-400q0 83 58.5 141.5T480-200Zm0-68q-26 0-50.5-9.5T386-306l188-188q19 19 28.5 43.5T612-400q0 55-38.5 93.5T480-268ZM320-680q17 0 28.5-11.5T360-720q0-17-11.5-28.5T320-760q-17 0-28.5 11.5T280-720q0 17 11.5 28.5T320-680Zm120 0q17 0 28.5-11.5T480-720q0-17-11.5-28.5T440-760q-17 0-28.5 11.5T400-720q0 17 11.5 28.5T440-680ZM240-160v-640 640Z"}, "local-atm": {"source": "material-symbols", "style": "outlined", "viewBox": "0 -960 960 960", "path": "M440-280h80v-40h40q17 0 28.5-11.5T600-360v-120q0-17-11.5-28.5T560-520H440v-40h160v-80h-80v-40h-80v40h-40q-17 0-28.5 11.5T360-600v120q0 17 11.5 28.5T400-440h120v40H360v80h80v40ZM160-160q-33 0-56.5-23.5T80-240v-480q0-33 23.5-56.5T160-800h640q33 0 56.5 23.5T880-720v480q0 33-23.5 56.5T800-160H160Zm0-80h640v-480H160v480Zm0 0v-480 480Z"}, "local-convenience-store": {"source": "material-symbols", "style": "outlined", "viewBox": "0 -960 960 960", "path": "M321-240h120v-40h-80v-40h80v-120H321v40h80v40h-80v120Zm280 0h40v-200h-40v80h-40v-80h-40v120h80v80Zm240-278v318q0 33-23.5 56.5T761-120H201q-33 0-56.5-23.5T121-200v-318q-23-21-35.5-54t-.5-72l42-136q8-26 28.5-43t47.5-17h556q27 0 47 16.5t29 43.5l42 136q12 39-.5 71T841-518Zm-272-42q27 0 41-18.5t11-41.5l-22-140h-78v148q0 21 14 36.5t34 15.5Zm-180 0q23 0 37.5-15.5T441-612v-148h-78l-22 140q-4 24 10.5 42t37.5 18Zm-178 0q18 0 31.5-13t16.5-33l22-154h-78l-40 134q-6 20 6.5 43t41.5 23Zm540 0q29 0 42-23t6-43l-42-134h-76l22 154q3 20 16.5 33t31.5 13ZM201-200h560v-282q-5 2-6.5 2H751q-27 0-47.5-9T663-518q-18 18-41 28t-49 10q-27 0-50.5-10T481-518q-17 18-39.5 28T393-480q-29 0-52.5-10T299-518q-21 21-41.5 29.5T211-480h-4.5q-2.5 0-5.5-2v282Zm560 0H201h560Z"}, "scale": {"source": "material-symbols", "style": "outlined", "viewBox": "0 -960 960 960", "path": "M80-80q0-111 29.5-189.5T185-400q46-52 103-80.5T400-520v-120q-137-17-228.5-84.5T80-880h800q0 88-91.5 155.5T560-640v120q55 11 112 39.5T775-400q46 52 75.5 130.5T880-80H640v-80h155q-18-152-113.5-220T480-448q-106 0-201.5 68T165-160h155v80H80Zm400-635q91 0 162-24.5T755-800H205q42 36 113 60.5T480-715Zm0 635q-33 0-56.5-23.5T400-160q0-17 6.5-31t17.5-25q24-24 81-50.5T640-320q-28 78-54 135t-50 81q-11 11-25 17.5T480-80Zm0-635Z"}, "tire-repair": {"source": "material-symbols", "style": "outlined", "viewBox": "0 -960 960 960", "path": "M760-640q-17 0-28.5-11.5T720-680q0-8 3.5-15.5T732-708q12-12 55-27l43-15q-8 23-15 43-6 17-13.5 33T788-652q-5 5-12.5 8.5T760-640ZM160-120q-33 0-56.5-23.5T80-200v-560q0-33 23.5-56.5T160-840h240q33 0 56.5 23.5T480-760v327q9-3 19-5t21-2q50 0 85 35t35 85v80q0 17 11.5 28.5T680-200q17 0 28.5-11.5T720-240v-200h-40v-57q-54-23-87-72t-33-111q0-83 58.5-141.5T760-880q83 0 141.5 58.5T960-680q0 62-33 111t-87 72v57h-40v200q0 50-35 85t-85 35q-50 0-85-35t-35-85v-80q0-17-11.5-28.5T520-360q-17 0-28.5 11.5T480-320v120q0 33-23.5 56.5T400-120H160Zm600-440q50 0 85-35t35-85q0-50-35-85t-85-35q-50 0-85 35t-35 85q0 50 35 85t85 35ZM160-200h240v-80l-80 80v-113l80-80v-87l-80 80v-113l80-80v-87l-80 80v-113l47-47H193l47 47v113l-80-80v87l80 80v113l-80-80v87l80 80v113l-80-80v80Zm120-280Z"}, "document": {"source": "material-symbols", "style": "sharp", "viewBox": "0 -960 960 960", "path": "M320-240h320v-80H320v80Zm0-160h320v-80H320v80ZM160-80v-800h400l240 240v560H160Zm360-520v-200H240v640h480v-440H520ZM240-800v200-200 640-640Z"}, "document-scanner": {"source": "material-symbols", "style": "outlined", "viewBox": "0 -960 960 960", "path": "M80-720v-200h200v80H160v120H80Zm720 0v-120H680v-80h200v200h-80ZM80-40v-200h80v120h120v80H80Zm600 0v-80h120v-120h80v200H680ZM280-240h400v-480H280v480Zm0 80q-33 0-56.5-23.5T200-240v-480q0-33 23.5-56.5T280-800h400q33 0 56.5 23.5T760-720v480q0 33-23.5 56.5T680-160H280Zm80-400h240v-80H360v80Zm0 120h240v-80H360v80Zm0 120h240v-80H360v80Zm-80 80v-480 480Z"}, "fax": {"source": "material-symbols", "style": "outlined", "viewBox": "0 -960 960 960", "path": "M200-120q-50 0-85-35t-35-85v-280q0-50 35-85t85-35q27 0 49.5 11t39.5 29h31v-200h400v200h40q50 0 85 35t35 85v320H289q-17 18-39.5 29T200-120Zm0-80q17 0 28.5-11.5T240-240v-280q0-17-11.5-28.5T200-560q-17 0-28.5 11.5T160-520v280q0 17 11.5 28.5T200-200Zm200-400h240v-120H400v120Zm-80 360h480v-240q0-17-11.5-28.5T760-520H320v280Zm280-160q17 0 28.5-11.5T640-440q0-17-11.5-28.5T600-480q-17 0-28.5 11.5T560-440q0 17 11.5 28.5T600-400Zm120 0q17 0 28.5-11.5T760-440q0-17-11.5-28.5T720-480q-17 0-28.5 11.5T680-440q0 17 11.5 28.5T720-400ZM600-280q17 0 28.5-11.5T640-320q0-17-11.5-28.5T600-360q-17 0-28.5 11.5T560-320q0 17 11.5 28.5T600-280Zm120 0q17 0 28.5-11.5T760-320q0-17-11.5-28.5T720-360q-17 0-28.5 11.5T680-320q0 17 11.5 28.5T720-280Zm-360 0h160v-200H360v200Zm-40 40v-280 280Z"}, "pets": {"source": "material-symbols", "style": "outlined", "viewBox": "0 -960 960 960", "path": "M180-475q-42 0-71-29t-29-71q0-42 29-71t71-29q42 0 71 29t29 71q0 42-29 71t-71 29Zm180-160q-42 0-71-29t-29-71q0-42 29-71t71-29q42 0 71 29t29 71q0 42-29 71t-71 29Zm240 0q-42 0-71-29t-29-71q0-42 29-71t71-29q42 0 71 29t29 71q0 42-29 71t-71 29Zm180 160q-42 0-71-29t-29-71q0-42 29-71t71-29q42 0 71 29t29 71q0 42-29 71t-71 29ZM266-75q-45 0-75.5-34.5T160-191q0-52 35.5-91t70.5-77q29-31 50-67.5t50-68.5q22-26 51-43t63-17q34 0 63 16t51 42q28 32 49.5 69t50.5 69q35 38 70.5 77t35.5 91q0 47-30.5 81.5T694-75q-54 0-107-9t-107-9q-54 0-107 9t-107 9Z"}, "fitness-center": {"source": "material-symbols", "style": "outlined", "viewBox": "0 -960 960 960", "path": "m536-84-56-56 142-142-340-340-142 142-56-56 56-58-56-56 84-84-56-58 56-56 58 56 84-84 56 56 58-56 56 56-142 142 340 340 142-142 56 56-56 58 56 56-84 84 56 58-56 56-58-56-84 84-56-56-58 56Z"}, "pool": {"source": "material-symbols", "style": "outlined", "viewBox": "0 -960 960 960", "path": "M80-120v-80q38 0 57-20t75-20q56 0 77 20t57 20q36 0 57-20t77-20q56 0 77 20t57 20q36 0 57-20t77-20q56 0 75 20t57 20v80q-59 0-77.5-20T748-160q-36 0-57 20t-77 20q-56 0-77-20t-57-20q-36 0-57 20t-77 20q-56 0-77-20t-57-20q-36 0-54.5 20T80-120Zm0-180v-80q38 0 57-20t75-20q56 0 77.5 20t56.5 20q36 0 57-20t77-20q56 0 77 20t57 20q36 0 57-20t77-20q56 0 75 20t57 20v80q-59 0-77.5-20T748-340q-36 0-55.5 20T614-300q-57 0-77.5-20T480-340q-38 0-56.5 20T346-300q-59 0-78.5-20T212-340q-36 0-54.5 20T80-300Zm196-204 133-133-40-40q-33-33-70-48t-91-15v-100q75 0 124 16.5t96 63.5l256 256q-17 11-33 17.5t-37 6.5q-36 0-57-20t-77-20q-56 0-77 20t-57 20q-21 0-37-6.5T276-504Zm392-336q42 0 71 29.5t29 70.5q0 42-29 71t-71 29q-42 0-71-29t-29-71q0-41 29-70.5t71-29.5Z"}, "rv-hookup": {"source": "material-symbols", "style": "outlined", "viewBox": "0 -960 960 960", "path": "m780-100-56-56 44-44H472q-12 36-43 58t-69 22q-38 0-68.5-22T248-200h-48q-50 0-85-35t-35-85v-240h240v-120H80v-80h520q33 0 56.5 23.5T680-680v400h86l-42-42 56-58 140 140-140 140ZM400-560h200v-120H400v120Zm-40 360q17 0 28.5-11.5T400-240q0-17-11.5-28.5T360-280q-17 0-28.5 11.5T320-240q0 17 11.5 28.5T360-200Zm-112-80q13-36 43.5-58t68.5-22q38 0 69 22t43 58h128v-200H160v160q0 17 11.5 28.5T200-280h48Zm0-200h-88 440-352Z"}, "chevron-left": {"source": "material-symbols", "style": "sharp", "viewBox": "0 -960 960 960", "path": "M560-240 320-480l240-240 56 56-184 184 184 184-56 56Z"}, "chevron-right": {"source": "material-symbols", "style": "sharp", "viewBox": "0 -960 960 960", "path": "M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z"}, "location-on-outlined": {"source": "material-symbols", "style": "outlined", "viewBox": "0 -960 960 960", "paths": [{"d": "M480-480q33 0 56.5-23.5T560-560q0-33-23.5-56.5T480-640q-33 0-56.5 23.5T400-560q0 33 23.5 56.5T480-480Zm0 294q122-112 181-203.5T720-552q0-109-69.5-178.5T480-800q-101 0-170.5 69.5T240-552q0 71 59 162.5T480-186Zm0 106Q319-217 239.5-334.5T160-552q0-150 96.5-239T480-880q127 0 223.5 89T800-552q0 100-79.5 217.5T480-80Zm0-480Z"}]}, "call-outlined": {"source": "material-symbols", "style": "outlined", "viewBox": "0 -960 960 960", "paths": [{"d": "M798-120q-125 0-247-54.5T329-329Q229-429 174.5-551T120-798q0-18 12-30t30-12h162q14 0 25 9.5t13 22.5l26 140q2 16-1 27t-11 19l-97 98q20 37 47.5 71.5T387-386q31 31 65 57.5t72 48.5l94-94q9-9 23.5-13.5T670-390l138 28q14 4 23 14.5t9 23.5v162q0 18-12 30t-30 12ZM241-600l66-66-17-94h-89q5 41 14 81t26 79Zm358 358q39 17 79.5 27t81.5 13v-88l-94-19-67 67ZM241-600Zm358 358Z"}]}, "language-outlined": {"source": "material-symbols", "style": "outlined", "viewBox": "0 -960 960 960", "paths": [{"d": "M480-80q-82 0-155-31.5t-127.5-86Q143-252 111.5-325T80-480q0-83 31.5-155.5t86-127Q252-817 325-848.5T480-880q83 0 155.5 31.5t127 86q54.5 54.5 86 127T880-480q0 82-31.5 155t-86 127.5q-54.5 54.5-127 86T480-80Zm0-82q26-36 45-75t31-83H404q12 44 31 83t45 75Zm-104-16q-18-33-31.5-68.5T322-320H204q29 50 72.5 87t99.5 55Zm208 0q56-18 99.5-55t72.5-87H638q-9 38-22.5 73.5T584-178ZM170-400h136q-3-20-4.5-39.5T300-480q0-21 1.5-40.5T306-560H170q-5 20-7.5 39.5T160-480q0 21 2.5 40.5T170-400Zm216 0h188q3-20 4.5-39.5T580-480q0-21-1.5-40.5T574-560H386q-3 20-4.5 39.5T380-480q0 21 1.5 40.5T386-400Zm268 0h136q5-20 7.5-39.5T800-480q0-21-2.5-40.5T790-560H654q3 20 4.5 39.5T660-480q0 21-1.5 40.5T654-400Zm-16-240h118q-29-50-72.5-87T584-782q18 33 31.5 68.5T638-640Zm-234 0h152q-12-44-31-83t-45-75q-26 36-45 75t-31 83Zm-200 0h118q9-38 22.5-73.5T376-782q-56 18-99.5 55T204-640Z"}]}, "my-location-outlined": {"source": "material-symbols", "style": "outlined", "viewBox": "0 -960 960 960", "paths": [{"d": "M440-42v-80q-125-14-214.5-103.5T122-440H42v-80h80q14-125 103.5-214.5T440-838v-80h80v80q125 14 214.5 103.5T838-520h80v80h-80q-14 125-103.5 214.5T520-122v80h-80Zm40-158q116 0 198-82t82-198q0-116-82-198t-198-82q-116 0-198 82t-82 198q0 116 82 198t198 82Zm0-120q-66 0-113-47t-47-113q0-66 47-113t113-47q66 0 113 47t47 113q0 66-47 113t-113 47Zm0-80q33 0 56.5-23.5T560-480q0-33-23.5-56.5T480-560q-33 0-56.5 23.5T400-480q0 33 23.5 56.5T480-400Zm0-80Z"}]}, "rating-mark": {"source": "design-canvas", "style": "filled", "viewBox": "0 0 14 14", "paths": [{"d": "M1.75 0H12.25A1.75 1.75 0 0 1 14 1.75V12.25A1.75 1.75 0 0 1 12.25 14H1.75A1.75 1.75 0 0 1 0 12.25V1.75A1.75 1.75 0 0 1 1.75 0Z"}, {"d": "M5.44445 8.28111L2.92338 7.41745C2.69283 7.33847 2.56996 7.08754 2.64894 6.85699C2.69311 6.72803 2.79442 6.62673 2.92338 6.58255L5.44445 5.71889C5.57341 5.67471 5.67471 5.57341 5.71889 5.44445L6.58255 2.92338C6.66153 2.69283 6.91246 2.56996 7.14301 2.64894C7.27197 2.69311 7.37327 2.79442 7.41745 2.92338L8.28111 5.44445C8.32529 5.57341 8.42659 5.67471 8.55555 5.71889L11.0766 6.58255C11.3072 6.66153 11.43 6.91246 11.3511 7.14301C11.3069 7.27197 11.2056 7.37327 11.0766 7.41745L8.55555 8.28111C8.42659 8.32529 8.32529 8.42659 8.28111 8.55555L7.41745 11.0766C7.33847 11.3072 7.08754 11.43 6.85699 11.3511C6.72803 11.3069 6.62673 11.2056 6.58255 11.0766L5.71889 8.55555C5.67471 8.42659 5.57341 8.32529 5.44445 8.28111Z", "style": "fill: var(--tpl-white, white)"}]}};
icons.add = {source:'material-symbols',style:'sharp',viewBox:'0 -960 960 960',path:'M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z'};
icons['schedule-outlined'] = {"source": "material-symbols", "style": "outlined", "viewBox": "0 -960 960 960", "path": "m612-292 56-56-148-148v-184h-80v216l172 172ZM480-80q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Zm0-400Zm0 320q133 0 226.5-93.5T800-480q0-133-93.5-226.5T480-800q-133 0-226.5 93.5T160-480q0 133 93.5 226.5T480-160Z"};
icons['build'] = {"source": "material-symbols", "style": "outlined", "viewBox": "0 -960 960 960", "path": "M686-132 444-376q-20 8-40.5 12t-43.5 4q-100 0-170-70t-70-170q0-36 10-68.5t28-61.5l146 146 72-72-146-146q29-18 61.5-28t68.5-10q100 0 170 70t70 170q0 23-4 43.5T584-516l244 242q12 12 12 29t-12 29l-84 84q-12 12-29 12t-29-12Zm29-85 27-27-256-256q18-20 26-46.5t8-53.5q0-60-38.5-104.5T386-758l74 74q12 12 12 28t-12 28L332-500q-12 12-28 12t-28-12l-74-74q9 57 53.5 95.5T360-440q26 0 52-8t47-25l256 256ZM472-488Z"};
icons.edit = {source:'material-symbols',style:'outlined',viewBox:'0 -960 960 960',path:'M200-200h57l391-391-57-57-391 391v57Zm-80 80v-170l528-527q12-11 26.5-17t30.5-6q16 0 31 6t26 18l55 56q12 11 17.5 26t5.5 30q0 16-5.5 30.5T817-647L290-120H120Zm640-584-56-56 56 56Zm-141 85-28-29 57 57-29-28Z'};
icons.delete = {source:'material-symbols',style:'outlined',viewBox:'0 -960 960 960',path:'M200-120v-600h-40v-80h200v-40h240v40h200v80h-40v600H200Zm80-80h400v-520H280v520Zm80-80h80v-360h-80v360Zm160 0h80v-360h-80v360ZM280-720v520-520Z'};
function icon(name, extra = '') {
 const i=icons[name];
 return `<svg class="tp-site-icon tp-site-icon_${name} tp-site-icon_size-sm tp-site-icon_source-${i.source} tp-site-icon_style-${i.style} ${extra}" viewBox="${i.viewBox}" aria-hidden="true" focusable="false">${(i.paths || [{d:i.path}]).map(p=>`<path d="${p.d}"${p.style?` style="${p.style}"`:''}/>`).join('')}</svg>`;
}
function button(element, variant = 'primary', extra = '') {
 element.classList.add('tp-site-button','tp-site-button_component','tp-site-button_size-compact','tp-site-button_variant-'+variant,'tp-site-button_surface-light');
 for(const cls of extra.split(' ').filter(Boolean)) element.classList.add(cls);
}
// Parking snapshots can combine a highway and a numeric exit in one label.
// Only normalize an explicit exit or an unambiguous second part.
function renderHeaderFacts(row, {hours, address, highway, exit}, categories = []) {
  row.replaceChildren();
  function add(cls, text) {
    if (!text) return;
    const item = document.createElement('span');
    item.className = cls;
    item.textContent = text;
    row.append(item);
    return item;
  }
  if (hours) {
    const item = add('lot-hours',hours);
    const status = /^(Open|Closed)\b/.exec(hours)?.[0];
    if (status) {
      const label = document.createElement('span');
      label.className = 'poi-top-' + status.toLowerCase();
      label.textContent = status;
      item.replaceChildren(label,hours.slice(status.length));
    }
  }
  add('poi-top-address',address);
  if (highway && highway !== '0') {
    const labels = highway.split(' · ').map(label => label.trim());
    if (labels.length === 2 && /^(?:exit\s+)?\d+[a-z]?$/i.test(labels[1])) {
      const number = labels.pop();
      if (!exit) exit = number;
    }
    for (const label of labels) add('lot-highway',label);
    const number = String(exit ?? '').trim().replace(/^exit\s+/i,'');
    if (number && number !== '0') add('lot-exit',/^\d+[a-z]?$/i.test(number) ? 'EXIT '+number : number);
  }
  row.append(...categories);
  row.hidden = !row.childElementCount;
}
// Shared by the gallery detail and the 07 state sheet. A missing score
// should not produce a zero or a dangling denominator.
function renderReviewTotal(host, score, label, latest) {
  host.replaceChildren();
  host.classList.add('review-total');
  if (score != null) {
    const value = document.createElement('div');
    value.className = 'review-value';
    const max = document.createElement('span');
    max.textContent = ' / 5';
    value.append(score.toFixed(1),max);
    host.append(value);
  }
  if (!label && !latest) return;
  const details = document.createElement('div');
  details.className = 'review-totals';
  if (label) {
    const count = document.createElement('div');
    count.className = 'review-count';
    count.textContent = label;
    details.append(count);
  }
  if (latest) {
    const date = document.createElement('div');
    date.className = 'review-latest';
    date.textContent = 'Latest review · ' + latest;
    details.append(date);
  }
  host.append(details);
}
function questionButton(element) {
  element.classList.remove('tpl-qa__action'); // The legacy action adds a text "+".
  button(element,'secondary','gallery-outline');
  element.innerHTML=icon('add')+'<span>Ask a question</span>';
}
// Keep the native summary as the toggle and group the entire response below it.
function groupAnswers(root) {
  for (const question of root.querySelectorAll('details.tpl-qa__q')) {
    const summary=question.querySelector(':scope > summary');
    if (!summary || question.querySelector(':scope > .qa-answer-panel')) continue;
    const panel=document.createElement('div');
    panel.className='qa-answer-panel';
    while (summary.nextSibling) panel.append(summary.nextSibling);
    question.append(panel);
  }
}

function answerDeleteDialog() {
  const dialog = document.createElement('dialog');
  dialog.className = 'qa-delete-dialog';
  dialog.setAttribute('aria-label', 'Delete your answer?');
  dialog.innerHTML = `
    <h2>Delete your answer?</h2>
    <p>This action can’t be undone.</p>
    <p class="qa-delete-error" role="alert" data-tp-qa-error hidden></p>
    <div class="qa-delete-actions">
      <button type="button" data-keep autofocus>Cancel</button>
      <button type="button" data-remove>Delete</button>
    </div>`;
  const cancel = dialog.querySelector('[data-keep]');
  const remove = dialog.querySelector('[data-remove]');
  button(cancel,'secondary');
  button(remove);
  cancel.onclick = () => dialog.close();
  dialog.oncancel = event => {
    event.stopPropagation();
    if (dialog.getAttribute('aria-busy') === 'true') event.preventDefault();
  };
  dialog.setBusy = busy => {
    dialog.setAttribute('aria-busy', String(busy));
    cancel.disabled = remove.disabled = busy;
    remove.textContent = busy ? 'Deleting…' : 'Delete';
  };
  return dialog;
}
return {icon, button, questionButton, groupAnswers, answerDeleteDialog, renderHeaderFacts, renderReviewTotal};
})();
