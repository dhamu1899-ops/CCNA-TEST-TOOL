/* Infinite Procedural CCNA 200-301 Question Generator (All 6 Domains!)
 * Generates mathematically & technically verified unique questions on EVERY run
 * so students cannot memorize or copy the same fixed test twice!
 */
window.CCNAGenerator = (function () {
  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  let seqCounter = 0;
  function uniqueId(tag) {
    seqCounter++;
    return `DYN-${tag}-${Date.now().toString(36).slice(-3)}${seqCounter}-${randInt(10, 99)}`;
  }

  function ipToInt(octets) {
    return (
      ((octets[0] << 24) >>> 0) +
      ((octets[1] << 16) >>> 0) +
      ((octets[2] << 8) >>> 0) +
      (octets[3] >>> 0)
    ) >>> 0;
  }

  function intToIp(num) {
    return [
      (num >>> 24) & 255,
      (num >>> 16) & 255,
      (num >>> 8) & 255,
      num & 255
    ].join(".");
  }

  function prefixToMaskInt(prefix) {
    return prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0;
  }

  function makeChoices(correctText, correctWhy, distractors) {
    const seen = new Set([correctText]);
    const list = [{ text: correctText, why: correctWhy, isCorrect: true }];
    for (const d of distractors) {
      if (list.length >= 4) break;
      if (d && d.text && !seen.has(d.text)) {
        seen.add(d.text);
        list.push({ text: d.text, why: d.why, isCorrect: false });
      }
    }
    const letters = ["A", "B", "C", "D"];
    const shuffled = shuffle(list);
    return {
      options: shuffled.map((item, idx) => ({ id: letters[idx], text: item.text, why: item.why })),
      correct: shuffled.map((item, idx) => (item.isCorrect ? letters[idx] : null)).filter(Boolean)
    };
  }

  function randomPrivateBase() {
    const choice = pick([0, 1, 2]);
    if (choice === 0) return [10, randInt(1, 250), randInt(0, 250), randInt(1, 254)];
    if (choice === 1) return [172, randInt(16, 31), randInt(0, 250), randInt(1, 254)];
    return [192, 168, randInt(1, 250), randInt(1, 254)];
  }

  function randomMac(hexFirst) {
    const b1 = hexFirst || pick(["00", "04", "08", "0C", "10", "24", "52", "A0", "B4", "C8"]);
    const h = () => randInt(16, 249).toString(16).toUpperCase().padStart(2, "0");
    return `${b1}${h()}.${h()}${h()}.${h()}${h()}`;
  }

  function randomHostName(prefix) {
    return `${prefix}${randInt(1, 9)}`;
  }

  // ===== DOMAIN 1: NETWORK FUNDAMENTALS =====
  function genSubnettingQuestion() {
    const prefix = randInt(25, 30);
    const octets = randomPrivateBase();
    const ipInt = ipToInt(octets);
    const maskInt = prefixToMaskInt(prefix);
    const netInt = (ipInt & maskInt) >>> 0;
    const blockSize = Math.pow(2, 32 - prefix);
    const bcastInt = (netInt + blockSize - 1) >>> 0;
    const firstInt = (netInt + 1) >>> 0;
    const lastInt = (bcastInt - 1) >>> 0;
    const hostOffset = randInt(1, Math.max(1, blockSize - 2));
    const hostIp = intToIp((netInt + hostOffset) >>> 0);
    const maskStr = intToIp(maskInt);
    const netStr = intToIp(netInt);
    const bcastStr = intToIp(bcastInt);
    const firstStr = intToIp(firstInt);
    const lastStr = intToIp(lastInt);
    const prevNet = intToIp((netInt - blockSize) >>> 0);
    const nextNet = intToIp((netInt + blockSize) >>> 0);

    const askType = pick(["network", "broadcast", "first", "last"]);
    const stem = pick([
      `What is the **${askType === "network" ? "network ID" : askType === "broadcast" ? "broadcast address" : askType + " usable host IP"}** for the subnet containing \`${hostIp}/${prefix}\`?`,
      `A PC is assigned \`${hostIp}\` with mask \`${maskStr}\`. Determine its **${askType === "network" ? "subnet network address" : askType === "broadcast" ? "broadcast address" : askType + " valid host IP"}**.`
    ]);

    if (askType === "network") {
      const { options, correct } = makeChoices(
        netStr,
        `Correct! With /${prefix} (${maskStr}), block size = ${blockSize}. ${hostIp} falls in ${netStr}–${bcastStr}, so the network ID is ${netStr}.`,
        [
          { text: bcastStr, why: `${bcastStr} is the BROADCAST address (last IP), not the network ID.` },
          { text: firstStr, why: `${firstStr} is the first usable host IP (Network ID + 1).` },
          { text: prevNet, why: `${prevNet} is the previous /${prefix} subnet ID.` },
          { text: nextNet, why: `${nextNet} is the next /${prefix} subnet ID.` }
        ]
      );
      return {
        id: uniqueId("SUBN"), domain: "d1", subtopic: "IPv4 Subnetting", difficulty: prefix >= 28 ? "medium" : "hard",
        type: "single", dynamic: true, objective: "1.6", prompt: stem,
        exhibit: `Host IP : ${hostIp}\nMask    : /${prefix} (${maskStr})\nBlock   : ${blockSize} addresses`,
        options, correct,
        explanation: `Block size = 2^(32 − ${prefix}) = ${blockSize}. Round ${hostIp.split(".")[3]} down to the nearest multiple of ${blockSize}: **${netStr}**.`,
        tip: `Range: ${netStr} (Network) | ${firstStr}–${lastStr} (${blockSize - 2} hosts) | ${bcastStr} (Broadcast).`
      };
    }

    if (askType === "broadcast") {
      const { options, correct } = makeChoices(
        bcastStr,
        `Correct! Next subnet starts at ${nextNet}, so subtracting 1 gives broadcast address ${bcastStr}.`,
        [
          { text: netStr, why: `${netStr} is the network ID, not the broadcast address.` },
          { text: lastStr, why: `${lastStr} is the last usable host IP (Broadcast − 1).` },
          { text: nextNet, why: `${nextNet} is the network ID of the next /${prefix} subnet.` },
          { text: intToIp((netInt - 1) >>> 0), why: `${intToIp((netInt - 1) >>> 0)} belongs to the previous subnet.` }
        ]
      );
      return {
        id: uniqueId("SUBB"), domain: "d1", subtopic: "IPv4 Subnetting", difficulty: "medium",
        type: "single", dynamic: true, objective: "1.6", prompt: stem,
        exhibit: `Host IP : ${hostIp}\nMask    : /${prefix} (${maskStr})`,
        options, correct,
        explanation: `Block size = ${blockSize}. Broadcast = Network (${netStr}) + ${blockSize - 1} = **${bcastStr}**.`,
        tip: "Next subnet ID − 1 = Broadcast address!"
      };
    }

    const isFirst = askType === "first";
    const target = isFirst ? firstStr : lastStr;
    const { options, correct } = makeChoices(
      target,
      isFirst ? `Correct! First usable host = Network ID + 1 = ${firstStr}.` : `Correct! Last usable host = Broadcast − 1 = ${lastStr}.`,
      [
        { text: netStr, why: `${netStr} is the reserved Network ID and cannot be assigned to a host.` },
        { text: bcastStr, why: `${bcastStr} is the reserved Broadcast address and cannot be assigned to a host.` },
        { text: isFirst ? lastStr : firstStr, why: isFirst ? `${lastStr} is the LAST usable IP, not the first.` : `${firstStr} is the FIRST usable IP, not the last.` },
        { text: nextNet, why: `${nextNet} is outside this subnet.` }
      ]
    );
    return {
      id: uniqueId("SUBH"), domain: "d1", subtopic: "IPv4 Subnetting", difficulty: "medium",
      type: "single", dynamic: true, objective: "1.6", prompt: stem,
      exhibit: `Host IP : ${hostIp}/${prefix} (${maskStr})`,
      options, correct,
      explanation: `Usable range for ${netStr}/${prefix} is ${firstStr} through ${lastStr} (${blockSize - 2} hosts).`,
      tip: "Usable hosts always sit strictly between Network ID and Broadcast!"
    };
  }

  function genHostCountQuestion() {
    const reqs = [
      { hosts: 2, p: 30 }, { hosts: 5, p: 29 }, { hosts: 12, p: 28 },
      { hosts: 25, p: 27 }, { hosts: 50, p: 26 }, { hosts: 110, p: 25 },
      { hosts: 220, p: 24 }, { hosts: 400, p: 23 }, { hosts: 900, p: 22 },
      { hosts: 1500, p: 21 }
    ];
    const picked = pick(reqs);
    const maxUsable = Math.pow(2, 32 - picked.p) - 2;
    const needed = picked.hosts <= 2 ? 2 : randInt(picked.hosts, Math.max(picked.hosts, maxUsable - 1));
    const correctP = picked.p;
    const maskCorrect = intToIp(prefixToMaskInt(correctP));
    const dept = pick(["Sales", "HR", "Engineering", "Guest Wi-Fi", "Branch Office", "Server VLAN", "VoIP Phones"]);

    const distractors = [correctP + 1, correctP - 1, correctP - 2, correctP + 2, correctP - 3, correctP - 4]
      .filter((p) => p >= 16 && p <= 30 && p !== correctP)
      .map((p) => {
        const u = Math.pow(2, 32 - p) - 2;
        return {
          text: `/${p} (${intToIp(prefixToMaskInt(p))})`,
          why: u < needed
            ? `Too small! /${p} gives only ${u} usable hosts, fewer than ${needed}.`
            : `Wastes extra space! /${p} gives ${u} usable hosts, while /${correctP} (${maxUsable}) already fits ${needed}.`
        };
      });

    const { options, correct } = makeChoices(
      `/${correctP} (${maskCorrect})`,
      `Correct! 2^${32 - correctP} − 2 = ${maxUsable} usable hosts — the smallest prefix fitting ${needed} devices.`,
      distractors
    );
    return {
      id: uniqueId("VLSM"), domain: "d1", subtopic: "IPv4 Subnetting", difficulty: correctP < 24 ? "hard" : "medium",
      type: "single", dynamic: true, objective: "1.6",
      prompt: `The **${dept}** subnet requires **${needed} usable IPv4 host addresses**. Which prefix length fits with the fewest wasted IPs?`,
      options, correct,
      explanation: `Choose smallest h where 2^h − 2 ≥ ${needed}. h = ${32 - correctP} gives ${maxUsable} usable hosts → 32 − ${32 - correctP} = **/${correctP}** (${maskCorrect}).`,
      tip: "Memorize host counts: /30=2, /29=6, /28=14, /27=30, /26=62, /25=126, /24=254, /23=510."
    };
  }

  function genPrivateIpCheck() {
    const cases = [
      { ip: `10.${randInt(0, 255)}.${randInt(0, 255)}.${randInt(1, 254)}`, type: "Private (RFC 1918)", why: "Falls inside 10.0.0.0/8 (10.0.0.0 – 10.255.255.255)." },
      { ip: `172.${randInt(16, 31)}.${randInt(0, 255)}.${randInt(1, 254)}`, type: "Private (RFC 1918)", why: "Falls inside 172.16.0.0/12 (172.16.0.0 – 172.31.255.255)." },
      { ip: `172.${pick([12, 13, 14, 15, 32, 33, 34, 40])}.${randInt(0, 250)}.${randInt(1, 254)}`, type: "Public IPv4", why: "Outside 172.16.0.0–172.31.255.255 — so it is publicly routable!" },
      { ip: `192.168.${randInt(0, 255)}.${randInt(1, 254)}`, type: "Private (RFC 1918)", why: "Falls inside 192.168.0.0/16 (192.168.0.0 – 192.168.255.255)." },
      { ip: `169.254.${randInt(1, 254)}.${randInt(1, 254)}`, type: "APIPA Link-Local (RFC 3927)", why: "Self-assigned when a DHCP server is unreachable (169.254.0.0/16)." },
      { ip: `127.${randInt(0, 255)}.${randInt(0, 255)}.${randInt(1, 254)}`, type: "Loopback (127.0.0.0/8)", why: "Reserved for testing the local host TCP/IP stack." }
    ];
    const picked = pick(cases);
    const allTypes = ["Private (RFC 1918)", "Public IPv4", "APIPA Link-Local (RFC 3927)", "Loopback (127.0.0.0/8)"];
    const { options, correct } = makeChoices(
      picked.type,
      `Correct! ${picked.ip}: ${picked.why}`,
      allTypes.filter((t) => t !== picked.type).map((t) => ({ text: t, why: `Incorrect. ${picked.ip} is actually ${picked.type}. ${picked.why}` }))
    );
    return {
      id: uniqueId("IPCL"), domain: "d1", subtopic: "IPv4 Private & Special", difficulty: "easy",
      type: "single", dynamic: true, objective: "1.7",
      prompt: `How is the IPv4 address \`${picked.ip}\` classified?`,
      options, correct,
      explanation: `${picked.ip} is **${picked.type}**. ${picked.why}`,
      tip: "Watch the 172 trap: 172.16–172.31 is Private, while 172.15 and 172.32 are Public!"
    };
  }

  function genEui64Question() {
    const firstByteHex = pick(["00", "04", "08", "0C", "10", "24", "52", "A0", "B4", "C8"]);
    const flipByte = (parseInt(firstByteHex, 16) ^ 2).toString(16).toUpperCase().padStart(2, "0");
    const mac = randomMac(firstByteHex);
    const [g1, g2, g3] = mac.split(".");
    const b2 = g1.slice(2, 4), b3 = g2.slice(0, 2), b4 = g2.slice(2, 4), b5 = g3.slice(0, 2), b6 = g3.slice(2, 4);
    const correctId = `${flipByte}${b2}:${b3}FF:FE${b4}:${b5}${b6}`;
    const { options, correct } = makeChoices(
      correctId,
      `Correct! Insert FF:FE in the middle of ${mac} and flip the 7th bit (XOR 0x02): ${firstByteHex} → ${flipByte}.`,
      [
        { text: `${firstByteHex}${b2}:${b3}FF:FE${b4}:${b5}${b6}`, why: `Forgot to flip the 7th (U/L) bit! ${firstByteHex} must change to ${flipByte}.` },
        { text: `${flipByte}${b2}:${b3}FE:FF${b4}:${b5}${b6}`, why: "Inserted FEFF instead of FFFE! EUI-64 ALWAYS inserts FFFE." },
        { text: `${(parseInt(firstByteHex, 16) ^ 1).toString(16).toUpperCase().padStart(2, "0")}${b2}:${b3}FF:FE${b4}:${b5}${b6}`, why: "Flipped bit 8 instead of bit 7 (XOR 0x02)." }
      ]
    );
    return {
      id: uniqueId("EUI"), domain: "d1", subtopic: "IPv6 Addressing", difficulty: "hard",
      type: "single", dynamic: true, objective: "1.9",
      prompt: `Interface \`Gi0/${randInt(0, 3)}\` has MAC address \`${mac}\`. What 64-bit IPv6 interface ID does **EUI-64** generate?`,
      options, correct,
      explanation: `Split ${mac} → insert \`FFFE\` → XOR first byte by \`0x02\` (${firstByteHex}→${flipByte}) → **${correctId}**.`,
      tip: "EUI-64 quick trick: Insert **FFFE**, toggle the 2s bit of byte 1!"
    };
  }

  // ===== DOMAIN 2: NETWORK ACCESS =====
  function genDtpQuestion() {
    const matrix = [
      { a: "dynamic desirable", b: "dynamic auto", res: "802.1Q Trunk", why: "Desirable actively initiates negotiation and Auto agrees to form a trunk." },
      { a: "dynamic auto", b: "dynamic auto", res: "Access Port", why: "Both sides wait passively — neither initiates DTP trunking, so it stays Access!" },
      { a: "dynamic desirable", b: "dynamic desirable", res: "802.1Q Trunk", why: "Both sides actively request a trunk and succeed." },
      { a: "trunk", b: "dynamic auto", res: "802.1Q Trunk", why: "Hard-coded `trunk` forces the link to trunk and Auto accepts." },
      { a: "trunk", b: "dynamic desirable", res: "802.1Q Trunk", why: "Hard-coded `trunk` + Desirable forms a trunk immediately." },
      { a: "trunk", b: "access", res: "Limited Connectivity / Mismatch", why: "Hard-coded trunk vs access disagrees on 802.1Q tagging — traffic drops for tagged VLANs." }
    ];
    const m = pick(matrix);
    const swA = randomHostName("SW");
    const swB = randomHostName("ASW");
    const { options, correct } = makeChoices(
      m.res,
      `Correct! ${m.why}`,
      ["802.1Q Trunk", "Access Port", "Limited Connectivity / Mismatch", "Err-Disabled Shutdown"]
        .filter((x) => x !== m.res)
        .map((x) => ({ text: x, why: `Incorrect for \`${m.a}\` + \`${m.b}\`. Actual result: ${m.res}. ${m.why}` }))
    );
    return {
      id: uniqueId("DTP"), domain: "d2", subtopic: "VLANs & Trunking", difficulty: "medium",
      type: "single", dynamic: true, objective: "2.2",
      prompt: `**${swA}** uses \`switchport mode ${m.a}\` and **${swB}** uses \`switchport mode ${m.b}\`. What operational link state results?`,
      options, correct,
      explanation: `${swA} (${m.a}) ↔ ${swB} (${m.b}) results in **${m.res}**. ${m.why}`,
      tip: "Only `dynamic auto` + `dynamic auto` defaults to Access! Always hard-code production trunks."
    };
  }

  function genEtherChannelQuestion() {
    const cases = [
      { a: "active", b: "passive", ok: "Forms LACP EtherChannel", why: "`active` initiates LACP and `passive` responds — valid 802.3ad/802.1AX bundle!" },
      { a: "passive", b: "passive", ok: "Fails to form (both waiting)", why: "Neither side sends LACP frames, so the bundle stays down." },
      { a: "desirable", b: "auto", ok: "Forms PAgP EtherChannel", why: "`desirable` initiates Cisco PAgP and `auto` responds — valid PAgP bundle!" },
      { a: "auto", b: "auto", ok: "Fails to form (both waiting)", why: "Neither side initiates PAgP negotiation." },
      { a: "active", b: "desirable", ok: "Fails (Protocol Mismatch)", why: "Cannot mix LACP (`active`) with PAgP (`desirable`)!" },
      { a: "on", b: "active", ok: "Fails (Static vs LACP)", why: "`on` sends no negotiation frames, so LACP `active` will not bundle with it." }
    ];
    const c = pick(cases);
    const { options, correct } = makeChoices(
      c.ok,
      `Correct! ${c.why}`,
      ["Forms LACP EtherChannel", "Forms PAgP EtherChannel", "Fails to form (both waiting)", "Fails (Protocol Mismatch)", "Fails (Static vs LACP)"]
        .filter((x) => x !== c.ok)
        .map((x) => ({ text: x, why: `Incorrect for \`${c.a}\` + \`${c.b}\`. ${c.why}` }))
    );
    return {
      id: uniqueId("ECH"), domain: "d2", subtopic: "EtherChannel", difficulty: "medium",
      type: "single", dynamic: true, objective: "2.4",
      prompt: `SW1 is configured with \`channel-group ${randInt(1, 10)} mode ${c.a}\` and SW2 with \`mode ${c.b}\`. What happens?`,
      options, correct,
      explanation: `Pairing \`${c.a}\` + \`${c.b}\` → **${c.ok}**. ${c.why}`,
      tip: "LACP = active/passive (≥1 active). PAgP = desirable/auto (≥1 desirable). Never mix!"
    };
  }

  function genStpRootQuestion() {
    const prioPool = [32768, 32768, 28672, 24576, 4096, 8192];
    const vlan = pick([1, 10, 20, 30, 50]);
    const switches = ["SW1", "SW2", "SW3", "SW4"].map((name) => {
      const prio = pick(prioPool);
      const mac = randomMac(pick(["00", "0C", "AA", "11", "22", "44"]));
      return { name, prio, mac, bid: prio + vlan };
    });
    const sorted = switches.slice().sort((a, b) => (a.bid !== b.bid ? a.bid - b.bid : a.mac.localeCompare(b.mac)));
    const winner = sorted[0];
    const exhibit = switches.map((s) => `${s.name}  | Priority: ${s.prio} (+VLAN ${vlan} = ${s.bid}) | MAC: ${s.mac}`).join("\n");
    const { options, correct } = makeChoices(
      winner.name,
      `Correct! ${winner.name} has the lowest Bridge ID (${winner.bid} / MAC ${winner.mac}). Lower ALWAYS wins in STP!`,
      switches.filter((s) => s.name !== winner.name).map((s) => ({
        text: s.name,
        why: `${s.name} loses to ${winner.name}: BID ${s.bid} (${s.mac}) is higher than ${winner.bid} (${winner.mac}).`
      }))
    );
    return {
      id: uniqueId("STPR"), domain: "d2", subtopic: "Spanning Tree (STP)", difficulty: "medium",
      type: "single", dynamic: true, objective: "2.5",
      prompt: `Which switch will be elected as the **Root Bridge** for **VLAN ${vlan}**?`,
      exhibit, options, correct,
      explanation: `STP elects the lowest Bridge ID (Priority + Extended System ID + MAC). Winner: **${winner.name}** (${winner.bid}, ${winner.mac}).`,
      tip: "In STP elections, LOWEST always wins!"
    };
  }

  function genCliSwitchQuestion() {
    const vlanId = pick([10, 15, 20, 25, 30, 35, 40, 50, 60, 75, 80, 99, 110]);
    const port = `Gi0/${randInt(2, 24)}`;
    const mode = pick(["access", "trunk-add"]);
    if (mode === "access") {
      return {
        id: uniqueId("CVL"), domain: "d2", subtopic: "VLANs & Trunking", difficulty: "easy",
        type: "cli", dynamic: true, objective: "2.1",
        prompt: `Assign access port \`${port}\` to **VLAN ${vlanId}** inside interface configuration mode.`,
        exhibit: `SW${randInt(1, 5)}(config)# interface ${port}\nSW(config-if)# switchport mode access\nSW(config-if)# ?`,
        acceptedAnswers: [`switchport access vlan ${vlanId}`, `sw acc vlan ${vlanId}`, `sw access vlan ${vlanId}`],
        placeholder: "switchport access vlan ...",
        hint: `Include VLAN ID ${vlanId}.`,
        explanation: `\`switchport access vlan ${vlanId}\` assigns an access port to VLAN ${vlanId}.`,
        wrongExamples: [
          { answer: `switchport trunk allowed vlan ${vlanId}`, why: "Trunk command, not access port assignment." },
          { answer: `switchport voice vlan ${vlanId}`, why: "Sets auxiliary voice VLAN for IP phones, not data VLAN." }
        ],
        tip: "Verify with `show vlan brief`!"
      };
    }
    return {
      id: uniqueId("CTA"), domain: "d2", subtopic: "VLANs & Trunking", difficulty: "medium",
      type: "cli", dynamic: true, objective: "2.2",
      prompt: `Safely **add** VLAN **${vlanId}** to an active 802.1Q trunk on \`${port}\` WITHOUT removing existing allowed VLANs.`,
      exhibit: `SW${randInt(1, 5)}(config)# interface ${port}\nSW(config-if)# switchport trunk allowed vlan 1,10,20\nSW(config-if)# ?`,
      acceptedAnswers: [`switchport trunk allowed vlan add ${vlanId}`, `sw trunk allowed vlan add ${vlanId}`],
      placeholder: "switchport trunk allowed vlan add ...",
      hint: "Don't forget the `add` keyword!",
      explanation: `Always include \`add\` (\`switchport trunk allowed vlan add ${vlanId}\`) so you don't overwrite VLANs 1, 10, 20!`,
      wrongExamples: [
        { answer: `switchport trunk allowed vlan ${vlanId}`, why: "Dangerous! Missing `add` wipes all existing production VLANs off the trunk!" },
        { answer: `switchport access vlan ${vlanId}`, why: "Only for access ports, not trunks." }
      ],
      tip: "Never omit `add` when adding VLANs to a live trunk!"
    };
  }

  // ===== DOMAIN 3: IP CONNECTIVITY =====
  function genLpmQuestion() {
    const o1 = pick([10, 172, 192]);
    const o2 = o1 === 10 ? randInt(1, 200) : o1 === 172 ? randInt(16, 30) : 168;
    const o3 = randInt(1, 240);
    const host4 = randInt(33, 60);
    const dest = `${o1}.${o2}.${o3}.${host4}`;
    const r16 = `${o1}.${o2}.0.0/16`, r24 = `${o1}.${o2}.${o3}.0/24`, r26 = `${o1}.${o2}.${o3}.0/26`, r27 = `${o1}.${o2}.${o3}.32/27`;
    const hops = shuffle(["192.0.2.10", "192.0.2.20", "192.0.2.30", "192.0.2.40"]);
    const exhibit =
      `${randomHostName("R")}# show ip route\n` +
      `S    ${r16.padEnd(18)} [1/0] via ${hops[0]}\n` +
      `D    ${r24.padEnd(18)} [90/3072] via ${hops[1]}\n` +
      `O    ${r26.padEnd(18)} [110/20] via ${hops[2]}\n` +
      `O    ${r27.padEnd(18)} [110/45] via ${hops[3]}`;
    const { options, correct } = makeChoices(
      `${r27} via ${hops[3]}`,
      `Correct! ${r27} covers .32–.63 (matching .${host4}) and has the longest prefix (/27 beats /26, /24, /16)!`,
      [
        { text: `${r16} via ${hops[0]}`, why: "AD 1 only breaks ties for identical prefixes. /16 is shorter than /27." },
        { text: `${r24} via ${hops[1]}`, why: "EIGRP AD 90 does not beat a longer /27 match." },
        { text: `${r26} via ${hops[2]}`, why: "Lower metric only matters for identical prefix lengths." }
      ]
    );
    return {
      id: uniqueId("LPM"), domain: "d3", subtopic: "Routing Table Logic", difficulty: "medium",
      type: "single", dynamic: true, objective: "3.1 / 3.2",
      prompt: `Which routing table entry forwards a packet destined for \`${dest}\`?`,
      exhibit, options, correct,
      explanation: "Longest Prefix Match ALWAYS wins packet forwarding before AD or metric.",
      tip: "Ignore `[AD/Metric]` until you find the longest `/mask` that matches!"
    };
  }

  function genAdCompetition() {
    const sources = [
      { name: "Connected", ad: 0 }, { name: "Static Route", ad: 1 },
      { name: "eBGP", ad: 20 }, { name: "Internal EIGRP", ad: 90 },
      { name: "OSPF", ad: 110 }, { name: "IS-IS", ad: 115 },
      { name: "RIP", ad: 120 }, { name: "External EIGRP", ad: 170 }, { name: "iBGP", ad: 200 }
    ];
    const picked4 = shuffle(sources).slice(0, 4);
    const winner = picked4.slice().sort((a, b) => a.ad - b.ad)[0];
    const net = `10.${randInt(10, 200)}.${randInt(1, 200)}.0/24`;
    const { options, correct } = makeChoices(
      `${winner.name}`,
      `Correct! ${winner.name} has the lowest Administrative Distance (AD ${winner.ad}) among the four sources.`,
      picked4.filter((s) => s.name !== winner.name).map((s) => ({
        text: s.name,
        why: `${s.name} has AD ${s.ad}, which is less trustworthy (higher) than ${winner.name}'s AD ${winner.ad}.`
      }))
    );
    return {
      id: uniqueId("ADC"), domain: "d3", subtopic: "Administrative Distance", difficulty: "easy",
      type: "single", dynamic: true, objective: "3.2",
      prompt: `A router learns the **exact same prefix** \`${net}\` from four sources. Which one gets installed in the routing table?`,
      options, correct,
      explanation: `Lower AD wins for identical prefixes: **${winner.name} (AD ${winner.ad})** beats ${picked4.filter((x) => x !== winner).map((x) => `${x.name} (${x.ad})`).join(", ")}.`,
      tip: "C=0, S=1, eBGP=20, EIGRP=90, OSPF=110, IS-IS=115, RIP=120."
    };
  }

  function genOspfRidQuestion() {
    const manual = Math.random() < 0.35;
    const lo1 = `10.1.1.${randInt(1, 90)}`;
    const lo2 = `10.2.2.${randInt(100, 240)}`;
    const ph1 = `192.168.${randInt(1, 50)}.${randInt(1, 100)}`;
    const ph2 = `192.168.${randInt(60, 200)}.${randInt(101, 250)}`;
    const manRid = `${randInt(1, 9)}.${randInt(1, 9)}.${randInt(1, 9)}.${randInt(1, 9)}`;

    const exhibit =
      (manual ? `router-id ${manRid}\n` : "(no manual router-id configured)\n") +
      `Loopback0 : ${lo1}/32 (up/up)\nLoopback1 : ${lo2}/32 (up/up)\nGi0/0     : ${ph1}/24 (up/up)\nGi0/1     : ${ph2}/24 (up/up)`;
    const winner = manual ? manRid : lo2;
    const reason = manual
      ? `Manually configured \`router-id ${manRid}\` always has #1 precedence over Loopbacks and physical interfaces!`
      : `With no manual RID, OSPF chooses the highest active Loopback IP: **${lo2}** beats ${lo1} and all physical interfaces.`;
    const { options, correct } = makeChoices(
      winner,
      `Correct! ${reason}`,
      [lo1, lo2, ph1, ph2, manRid]
        .filter((x) => x !== winner)
        .map((x) => ({ text: x, why: `Not selected! OSPF RID order is: 1) Manual router-id, 2) Highest Loopback, 3) Highest Physical.` }))
    );
    return {
      id: uniqueId("ORID"), domain: "d3", subtopic: "OSPFv2", difficulty: "medium",
      type: "single", dynamic: true, objective: "3.4",
      prompt: `What **OSPF Router ID** will \`${randomHostName("R")}\` select on startup?`,
      exhibit, options, correct, explanation: reason,
      tip: "OSPF RID order: Manual → Highest Loopback → Highest Physical!"
    };
  }

  function genHsrpElection() {
    const grp = randInt(1, 50);
    const base = `10.${randInt(10, 99)}.1.`;
    const p1 = pick([100, 100, 110, 120]);
    const p2 = pick([100, 100, 90, 115]);
    const ip1 = `${base}${randInt(2, 10)}`;
    const ip2 = `${base}${randInt(11, 25)}`;
    const r1Wins = p1 > p2 || (p1 === p2 && Number(ip1.split(".")[3]) > Number(ip2.split(".")[3]));
    const winner = r1Wins ? "R1" : "R2";
    const loser = r1Wins ? "R2" : "R1";
    const { options, correct } = makeChoices(
      `${winner} becomes Active`,
      `Correct! In HSRP, HIGHER priority wins (tie → HIGHER interface IP). ${winner} wins.`,
      [
        { text: `${loser} becomes Active`, why: `Incorrect — ${loser} has lower priority (or lower IP on tie).` },
        { text: "Both act as Active simultaneously", why: "HSRP is Active/Standby — only one Active per group (GLBP load-balances)." },
        { text: "Both stay in Init due to matching group", why: "Matching HSRP group numbers are required!" }
      ]
    );
    return {
      id: uniqueId("HSRP"), domain: "d3", subtopic: "FHRP & HSRP", difficulty: "medium",
      type: "single", dynamic: true, objective: "3.5",
      prompt: `Both routers boot simultaneously in HSRP group **${grp}**. Which router becomes **Active**?`,
      exhibit: `R1: IP ${ip1} | standby ${grp} priority ${p1}\nR2: IP ${ip2} | standby ${grp} priority ${p2}`,
      options, correct,
      explanation: `HSRP favors **highest priority** (${p1} vs ${p2}), then **highest IP** (${ip1} vs ${ip2}) → **${winner}** is Active.`,
      tip: "Higher is better in HSRP! (Opposite of STP!)"
    };
  }

  function genOspfCli() {
    const net3 = randInt(10, 220);
    const area = pick([0, 10, 20, 50]);
    const netIp = `10.${randInt(10, 99)}.${net3}.0`;
    return {
      id: uniqueId("COS"), domain: "d3", subtopic: "OSPFv2", difficulty: "medium",
      type: "cli", dynamic: true, objective: "3.4",
      prompt: `Inside \`router ospf ${randInt(1, 5)}\`, advertise **\`${netIp}/24\`** into **Area ${area}**.`,
      exhibit: `${randomHostName("R")}(config-router)# ?`,
      acceptedAnswers: [`network ${netIp} 0.0.0.255 area ${area}`, `net ${netIp} 0.0.0.255 area ${area}`],
      placeholder: `network ${netIp} ...`,
      hint: "Wildcard mask for /24 is `0.0.0.255`.",
      explanation: `\`network ${netIp} 0.0.0.255 area ${area}\` enables OSPF on interfaces matching ${netIp}/24 in Area ${area}.`,
      wrongExamples: [
        { answer: `network ${netIp} 255.255.255.0 area ${area}`, why: "Used subnet mask instead of wildcard mask `0.0.0.255`." },
        { answer: `network ${netIp}/24 area ${area}`, why: "CIDR notation is invalid inside IOS `router ospf`." }
      ],
      tip: "Wildcard = 255.255.255.255 − subnet mask!"
    };
  }

  // ===== DOMAIN 4: IP SERVICES =====
  function genSyslogQuestion() {
    const levels = [
      { n: 0, name: "emergencies" }, { n: 1, name: "alerts" }, { n: 2, name: "critical" },
      { n: 3, name: "errors" }, { n: 4, name: "warnings" }, { n: 5, name: "notifications" }, { n: 6, name: "informational" }
    ];
    const picked = pick(levels.slice(1, 6));
    const { options, correct } = makeChoices(
      `Levels 0 through ${picked.n}`,
      `Correct! \`logging trap ${picked.name}\` (level ${picked.n}) forwards level ${picked.n} AND all lower (more severe) levels: 0–${picked.n}.`,
      [
        { text: `Only level ${picked.n} (${picked.name})`, why: "Syslog traps always include all more severe (lower-numbered) levels too." },
        { text: `Levels ${picked.n} through 7`, why: "Reversed! 0 is most severe, 7 is debugging." },
        { text: "Levels 0 through 7", why: "That only happens with `logging trap debugging` (level 7)." }
      ]
    );
    return {
      id: uniqueId("SYS"), domain: "d4", subtopic: "Syslog", difficulty: "medium",
      type: "single", dynamic: true, objective: "4.5",
      prompt: `On \`${randomHostName("R")}\`, an admin sets \`logging trap ${picked.name}\`. Which Syslog severity levels are sent to the server?`,
      options, correct,
      explanation: `0=Emergencies … 7=Debugging. Setting **${picked.name}** (${picked.n}) sends **0–${picked.n}**.`,
      tip: "Every Awesome Cisco Engineer Will Need Icecream Daily (0→7)."
    };
  }

  function genPortQuestion() {
    const table = [
      { svc: "SSH", ans: "TCP 22" }, { svc: "Telnet", ans: "TCP 23" },
      { svc: "FTP (Control)", ans: "TCP 21" }, { svc: "TFTP", ans: "UDP 69" },
      { svc: "NTP", ans: "UDP 123" }, { svc: "SNMP Polling", ans: "UDP 161" },
      { svc: "SNMP Traps", ans: "UDP 162" }, { svc: "Syslog", ans: "UDP 514" },
      { svc: "DHCP Server", ans: "UDP 67" }, { svc: "HTTPS", ans: "TCP 443" }
    ];
    const p = pick(table);
    const others = shuffle(table.filter((x) => x.ans !== p.ans)).slice(0, 3);
    const { options, correct } = makeChoices(
      p.ans,
      `Correct! ${p.svc} uses well-known port **${p.ans}**.`,
      others.map((o) => ({ text: o.ans, why: `${o.ans} belongs to **${o.svc}**, not ${p.svc}.` }))
    );
    return {
      id: uniqueId("PRT"), domain: "d4", subtopic: "Ports & Protocols", difficulty: "easy",
      type: "single", dynamic: true, objective: "4.x / 1.5",
      prompt: `Which transport protocol and port number should an ACL permit for **${p.svc}** traffic?`,
      options, correct,
      explanation: `**${p.svc}** operates over **${p.ans}**.`,
      tip: "Keep the Cheat Sheet button handy to drill all TCP/UDP ports!"
    };
  }

  // ===== DOMAIN 5: SECURITY FUNDAMENTALS =====
  function genWildcardQuestion() {
    const prefix = randInt(20, 30);
    const maskStr = intToIp(prefixToMaskInt(prefix));
    const wildStr = maskStr.split(".").map((o) => 255 - Number(o)).join(".");
    return {
      id: uniqueId("WCLI"), domain: "d5", subtopic: "ACLs (Access Control Lists)", difficulty: "medium",
      type: "cli", dynamic: true, objective: "5.6",
      prompt: `Enter the exact ACL **wildcard mask** matching \`${maskStr}\` (\`/${prefix}\`).`,
      exhibit: `Subnet Mask : ${maskStr} (/${prefix})\nFormula     : 255.255.255.255 − ${maskStr}`,
      acceptedAnswers: [wildStr],
      placeholder: "e.g. 0.0.0.255",
      hint: "Subtract every octet from 255.",
      explanation: `255.255.255.255 − ${maskStr} = **${wildStr}**.`,
      wrongExamples: [
        { answer: maskStr, why: "That is the subnet mask itself, not the wildcard mask." },
        { answer: "0.0.0.0", why: "Matches only a single exact host (/32)." }
      ],
      tip: "In ACLs/OSPF, wildcard `0` = match bit, `1` = ignore bit."
    };
  }

  // ===== DOMAIN 6: AUTOMATION & PROGRAMMABILITY =====
  function genHttpStatusQuestion() {
    const codes = [
      { code: "200 OK", meaning: "Request succeeded and returned data" },
      { code: "201 Created", meaning: "New resource was successfully created" },
      { code: "400 Bad Request", meaning: "Malformed JSON or invalid request syntax" },
      { code: "401 Unauthorized", meaning: "Missing or invalid authentication token/credentials" },
      { code: "403 Forbidden", meaning: "Authenticated, but lacks permission/role" },
      { code: "404 Not Found", meaning: "Target API endpoint URL or resource does not exist" },
      { code: "500 Internal Server Error", meaning: "Server/controller crashed or hit an internal fault" }
    ];
    const c = pick(codes);
    const others = shuffle(codes.filter((x) => x.code !== c.code)).slice(0, 3);
    const { options, correct } = makeChoices(
      c.meaning,
      `Correct! HTTP **${c.code}** means: ${c.meaning}.`,
      others.map((o) => ({ text: o.meaning, why: `That describes HTTP **${o.code}**, not ${c.code}.` }))
    );
    return {
      id: uniqueId("HTTP"), domain: "d6", subtopic: "REST APIs & HTTP", difficulty: "easy",
      type: "single", dynamic: true, objective: "6.4",
      prompt: `A Python script calls the Cisco Catalyst Center REST API and receives HTTP status **\`${c.code}\`**. What does this indicate?`,
      options, correct,
      explanation: `**${c.code}**: ${c.meaning}.`,
      tip: "2xx = Success · 4xx = Client/your request · 5xx = Server error!"
    };
  }

  const generators = [
    genSubnettingQuestion,
    genHostCountQuestion,
    genPrivateIpCheck,
    genEui64Question,
    genDtpQuestion,
    genEtherChannelQuestion,
    genStpRootQuestion,
    genCliSwitchQuestion,
    genLpmQuestion,
    genAdCompetition,
    genOspfRidQuestion,
    genHsrpElection,
    genOspfCli,
    genSyslogQuestion,
    genPortQuestion,
    genWildcardQuestion,
    genHttpStatusQuestion
  ];

  function generateBatch(count, filters = {}) {
    const out = [];
    let guard = 0;
    while (out.length < count && guard < count * 18) {
      guard++;
      const q = pick(generators)();
      if (filters.domains && filters.domains.length > 0 && !filters.domains.includes(q.domain)) continue;
      if (filters.types && filters.types.length > 0 && !filters.types.includes(q.type)) continue;
      if (filters.difficulties && filters.difficulties.length > 0 && !filters.difficulties.includes(q.difficulty)) continue;
      if (filters.subtopics && filters.subtopics.length > 0 && !filters.subtopics.includes(q.subtopic)) continue;
      out.push(q);
    }
    return out;
  }

  return { generateBatch, countGenerators: generators.length };
})();
