window.CCNA_QUESTIONS = (window.CCNA_QUESTIONS || []).concat([
  {
    id: "D2-01",
    domain: "d2",
    subtopic: "VLANs & Trunking",
    difficulty: "easy",
    type: "single",
    objective: "2.1 / 2.2",
    prompt: "Which IEEE standard defines VLAN frame tagging on Ethernet trunk links by inserting a 4-byte tag into the Layer 2 header?",
    options: [
      { id: "A", text: "IEEE 802.1X", why: "802.1X is port-based network access control (authentication using EAP/RADIUS), not VLAN tagging." },
      { id: "B", text: "IEEE 802.1Q", why: "Correct! 802.1Q inserts a 4-byte tag (containing a 12-bit VLAN ID supporting up to 4094 VLANs and 3-bit PCP CoS priority) between the Source MAC and EtherType fields." },
      { id: "C", text: "IEEE 802.3ad", why: "802.3ad (now 802.1AX) defines Link Aggregation (LACP) EtherChannel, not VLAN trunking." },
      { id: "D", text: "IEEE 802.1w", why: "802.1w defines Rapid Spanning Tree Protocol (RSTP), not VLAN tagging." }
    ],
    correct: ["B"],
    explanation: "IEEE 802.1Q is the universal standard for VLAN trunk tagging. Cisco's legacy proprietary ISL encapsulated the entire frame in a 26-byte header + 4-byte trailer and is no longer supported on modern switches.",
    tip: "802.1Q = Tagging (12-bit VID = 4,096 values; 1–4094 usable). 802.1w = RSTP. 802.1X = Port Auth."
  },
  {
    id: "D2-02",
    domain: "d2",
    subtopic: "VLANs & Trunking",
    difficulty: "medium",
    type: "single",
    objective: "2.2",
    prompt: "On an 802.1Q trunk link, how are frames belonging to the Native VLAN handled by default?",
    options: [
      { id: "A", text: "They are dropped unless explicitly allowed", why: "False. Native VLAN traffic is forwarded across the trunk normally—just without an 802.1Q header tag." },
      { id: "B", text: "They are transmitted untagged across the trunk link", why: "Correct! By default, VLAN 1 is the native VLAN and its frames cross an 802.1Q trunk untagged so legacy non-VLAN-aware devices can still communicate." },
      { id: "C", text: "They are encapsulated using Cisco ISL", why: "802.1Q trunks never switch dynamically to ISL for native VLAN traffic." },
      { id: "D", text: "They are tagged with VLAN ID 0", why: "Tag 0 is reserved for priority-only (802.1p) frames, not standard native VLAN forwarding." }
    ],
    correct: ["B"],
    explanation: "If the native VLAN differs between the two ends of an 802.1Q trunk, frames sent untagged from VLAN 10 on Switch A get placed into VLAN 20 on Switch B—causing a native VLAN mismatch and potential VLAN hopping risk.",
    tip: "Best practice: Change the native VLAN from default VLAN 1 to an unused VLAN (e.g., VLAN 999) on BOTH ends of every trunk."
  },
  {
    id: "D2-03",
    domain: "d2",
    subtopic: "VLANs & Trunking",
    difficulty: "medium",
    type: "single",
    objective: "2.2",
    prompt: "Two switches are connected via a link where Switch A is configured with `switchport mode dynamic desirable` and Switch B is configured with `switchport mode dynamic auto`. What operational mode will the link negotiate?",
    options: [
      { id: "A", text: "Access mode", why: "Dynamic auto + dynamic auto produces an access link. Here Switch A is dynamic desirable, which actively initiates trunk negotiation." },
      { id: "B", text: "Trunk mode", why: "Correct! `dynamic desirable` actively sends DTP frames requesting a trunk, and `dynamic auto` agrees to become a trunk when asked—so the link forms an 802.1Q trunk." },
      { id: "C", text: "Err-disabled state", why: "DTP mismatch does not err-disable the port (only hard-coded access vs trunk creates connectivity failure, not err-disable)." },
      { id: "D", text: "Link remains down", why: "Both sides understand DTP and happily form an operational trunk." }
    ],
    correct: ["B"],
    explanation: "DTP negotiation matrix: Trunk + Trunk = Trunk; Trunk + Auto/Desirable = Trunk; Desirable + Desirable = Trunk; Desirable + Auto = Trunk; Auto + Auto = Access!",
    tip: "Only `Auto + Auto` fails to form a trunk. In production, always hard-code `switchport mode trunk` and `switchport nonegotiate`."
  },
  {
    id: "D2-04",
    domain: "d2",
    subtopic: "VLANs & Trunking",
    difficulty: "medium",
    type: "cli",
    objective: "2.1",
    prompt: "CLI / Written Answer: Inside interface configuration mode (`Switch(config-if)#`), enter the command to assign a switch port to access VLAN 20.",
    exhibit: "Switch(config)# interface GigabitEthernet0/5\nSwitch(config-if)# ?",
    acceptedAnswers: ["switchport access vlan 20", "sw acc vlan 20", "sw access vlan 20"],
    placeholder: "Type the IOS interface command",
    hint: "Starts with `switchport access ...`",
    explanation: "After setting `switchport mode access`, use `switchport access vlan 20` to bind the port to VLAN 20. If VLAN 20 does not yet exist, IOS automatically creates it.",
    wrongExamples: [
      { answer: "switchport trunk allowed vlan 20", why: "Configures allowed VLANs on a trunk port, not an access port." },
      { answer: "switchport trunk native vlan 20", why: "Sets the untagged native VLAN on a trunk link." },
      { answer: "switchport voice vlan 20", why: "Assigns the auxiliary voice VLAN for a Cisco IP Phone, not the data access VLAN." }
    ],
    tip: "Always pair `switchport mode access` with `switchport access vlan <ID>` to prevent DTP negotiation."
  },
  {
    id: "D2-05",
    domain: "d2",
    subtopic: "CDP & LLDP",
    difficulty: "easy",
    type: "single",
    objective: "2.3",
    prompt: "A network engineer connects a Cisco Catalyst switch to a Juniper router and wants Layer 2 neighbor discovery between the two vendors. Which protocol should be enabled?",
    options: [
      { id: "A", text: "CDP (Cisco Discovery Protocol)", why: "CDP is Cisco-proprietary and is disabled/unsupported on most non-Cisco equipment like Juniper routers." },
      { id: "B", text: "LLDP (Link Layer Discovery Protocol — IEEE 802.1AB)", why: "Correct! LLDP is the vendor-neutral IEEE standard for Layer 2 neighbor discovery, allowing Cisco, Juniper, Arista, HP, and IP phones to share device IDs, ports, and capabilities." },
      { id: "C", text: "VTP (VLAN Trunking Protocol)", why: "VTP is a Cisco-proprietary VLAN database synchronization protocol, not a multivendor neighbor discovery tool." },
      { id: "D", text: "DTP (Dynamic Trunking Protocol)", why: "DTP is a Cisco-proprietary protocol that negotiates trunk mode; it does not discover device hostnames or management IPs across vendors." }
    ],
    correct: ["B"],
    explanation: "CDP runs enabled by default on Cisco devices (60s advertise / 180s hold). LLDP (IEEE 802.1AB) is disabled by default on Cisco IOS and must be turned on globally with `lldp run`.",
    tip: "CDP = Cisco only (on by default). LLDP = Vendor-neutral (enable with `lldp run`)."
  },
  {
    id: "D2-06",
    domain: "d2",
    subtopic: "EtherChannel",
    difficulty: "medium",
    type: "single",
    objective: "2.4",
    prompt: "An engineer wants to configure an IEEE standard LACP EtherChannel between SW1 and SW2 so that SW1 actively initiates negotiation. Which mode pair works?",
    options: [
      { id: "A", text: "SW1: `active` | SW2: `passive`", why: "Correct! `active` initiates LACP negotiation packets, and `passive` listens and responds. An `active` + `passive` pair successfully bundles into an LACP EtherChannel." },
      { id: "B", text: "SW1: `passive` | SW2: `passive`", why: "Fails! Neither switch initiates LACP negotiations, so the EtherChannel never forms." },
      { id: "C", text: "SW1: `desirable` | SW2: `auto`", why: "`desirable` and `auto` are PAgP (Cisco-proprietary) modes, NOT IEEE standard LACP modes." },
      { id: "D", text: "SW1: `active` | SW2: `desirable`", why: "Fails! Mixing LACP (`active`) with PAgP (`desirable`) creates a protocol mismatch and prevents bundling." }
    ],
    correct: ["A"],
    explanation: "EtherChannel modes: LACP (802.3ad/802.1AX) uses `active` / `passive` (at least one side must be `active`). PAgP (Cisco) uses `desirable` / `auto` (at least one side must be `desirable`). Static (no protocol) uses `on` + `on`.",
    tip: "Mnemonic: LACP = Active/Passive (AP). PAgP = Desirable/Auto (DA). Never mix protocols!"
  },
  {
    id: "D2-07",
    domain: "d2",
    subtopic: "EtherChannel",
    difficulty: "medium",
    type: "multi",
    objective: "2.4",
    prompt: "Which THREE interface parameters must match on all member ports of a Layer 2 EtherChannel bundle for it to form properly? (Choose three.)",
    options: [
      { id: "A", text: "Speed and duplex settings", why: "Correct! All physical member ports must run the exact same speed (e.g., 1000 Mbps) and duplex (full)." },
      { id: "B", text: "Interface description text", why: "Incorrect. Port descriptions are purely informational metadata and never affect EtherChannel bundling." },
      { id: "C", text: "Access VLAN or trunk allowed VLAN list and native VLAN", why: "Correct! Every member link must have identical VLAN membership (same access VLAN, or same trunk encapsulation, native VLAN, and allowed VLANs)." },
      { id: "D", text: "Physical port numbers (must be sequential like Gi0/1 and Gi0/2)", why: "Incorrect. Non-consecutive ports (e.g., Gi0/1 and Gi0/24) can bundle together as long as their parameters match." },
      { id: "E", text: "Switchport mode (all access or all trunk)", why: "Correct! All ports in the channel group must operate in the same Layer 2 switchport mode (all access or all trunk)." }
    ],
    correct: ["A", "C", "E"],
    explanation: "EtherChannel requires matching speed, duplex, switchport mode (access/trunk), access VLAN (if access), native VLAN and allowed VLANs (if trunk), and STP port cost/protocol settings. Port numbers and descriptions do NOT need to match.",
    tip: "Verify EtherChannel health with `show etherchannel summary`: look for `(SU)` Layer 2 in use and `(P)` bundled in port-channel."
  },
  {
    id: "D2-08",
    domain: "d2",
    subtopic: "Spanning Tree (STP)",
    difficulty: "medium",
    type: "single",
    objective: "2.5",
    prompt: "During Rapid PVST+ Root Bridge election, four switches all retain the default priority of 32768 for VLAN 1. Which switch becomes the Root Bridge?",
    options: [
      { id: "A", text: "The switch with the highest MAC address", why: "Incorrect! In STP, LOWER is better—the lowest Bridge ID (Priority + Extended System ID + MAC) wins." },
      { id: "B", text: "The switch with the lowest MAC address", why: "Correct! Bridge ID consists of Priority (default 32768 + VLAN ID) and MAC address. When priorities tie, the switch with the numerically lowest base MAC address wins." },
      { id: "C", text: "The switch with the highest IP address on VLAN 1", why: "STP operates strictly at Layer 2 and never inspects IP addresses during elections." },
      { id: "D", text: "The switch with the most active trunk ports", why: "Number of ports has zero impact on Root Bridge election." }
    ],
    correct: ["B"],
    explanation: "Root Bridge election compares Bridge ID (BID): lowest Priority wins first. If priorities tie (e.g., all 32769 in VLAN 1 with extended system ID), the lowest MAC address breaks the tie.",
    tip: "STP tiebreakers always favor LOWEST values: Lowest BID → Lowest Root Path Cost → Lowest Sender BID → Lowest Sender Port ID."
  },
  {
    id: "D2-09",
    domain: "d2",
    subtopic: "Spanning Tree (STP)",
    difficulty: "medium",
    type: "single",
    objective: "2.5",
    prompt: "How does Rapid PVST+ (802.1w) consolidate the classic 802.1D Spanning Tree port states?",
    options: [
      { id: "A", text: "Disabled, Blocking, and Listening are combined into Discarding; Learning and Forwarding remain", why: "Correct! RSTP uses only three port states: Discarding, Learning, and Forwarding, achieving sub-second convergence using Proposal/Agreement handshakes." },
      { id: "B", text: "Listening and Learning are removed completely, leaving only Blocking and Forwarding", why: "Incorrect. Learning is still required so the switch populates its MAC address table before forwarding frames." },
      { id: "C", text: "RSTP keeps all five 802.1D states but cuts timers in half", why: "Incorrect. RSTP explicitly replaces the five states with three states and relies on active negotiation rather than passive timers." },
      { id: "D", text: "It introduces two new states: Backup and Alternate", why: "Alternate and Backup are RSTP port ROLES (not port states)!" }
    ],
    correct: ["A"],
    explanation: "802.1D States (5): Disabled, Blocking, Listening, Learning, Forwarding. 802.1w RSTP States (3): Discarding, Learning, Forwarding. RSTP Port Roles (4): Root, Designated, Alternate, Backup.",
    tip: "Don't confuse RSTP STATES (Discarding, Learning, Forwarding) with RSTP ROLES (Root, Designated, Alternate, Backup)."
  },
  {
    id: "D2-10",
    domain: "d2",
    subtopic: "Spanning Tree (STP)",
    difficulty: "hard",
    type: "single",
    objective: "2.5",
    prompt: "In Rapid PVST+, what is the difference between an Alternate port role and a Backup port role?",
    options: [
      { id: "A", text: "Alternate provides a redundant path to the Root Bridge; Backup provides a redundant path to a shared segment (like a hub) where the same switch already has a Designated port", why: "Correct! An Alternate port receives superior BPDUs from ANOTHER switch (standby Root port). A Backup port receives superior BPDUs from the SAME switch (e.g., two cables into a hub or looped back)." },
      { id: "B", text: "Backup provides a standby Root port; Alternate connects directly to end-user PCs", why: "Ports connecting to end-user PCs are Edge ports (PortFast). Backup ports receive BPDUs from their own switch." },
      { id: "C", text: "Alternate ports forward traffic immediately; Backup ports stay in Listening", why: "Both Alternate and Backup ports stay in the Discarding state until a topology change promotes them." },
      { id: "D", text: "Backup ports only exist on the Root Bridge", why: "Actually, the Root Bridge can have a Backup port if two of its ports connect to the same shared segment, though any switch can have one. That is not the defining distinction." }
    ],
    correct: ["A"],
    explanation: "Alternate = backup path toward the Root Bridge (receives BPDUs from a different switch). Backup = backup Designated port on the same collision domain (receives BPDUs from itself).",
    tip: "Think: Alternate = Alternate switch path to Root. Backup = Backup cable on the same segment."
  },
  {
    id: "D2-11",
    domain: "d2",
    subtopic: "Spanning Tree (STP)",
    difficulty: "medium",
    type: "single",
    objective: "2.5",
    prompt: "A switch access port connects directly to a user workstation and has PortFast and BPDU Guard enabled. What happens if someone plugs a rogue switch into that wall jack and it sends a BPDU?",
    options: [
      { id: "A", text: "The port stays up and accepts the rogue switch as the new Root Bridge", why: "That would happen without BPDU Guard/Root Guard—a major Layer 2 outage risk." },
      { id: "B", text: "The port transitions immediately into the err-disabled state", why: "Correct! BPDU Guard protects PortFast edge ports: the moment any BPDU is received, the port is immediately shut down (`err-disabled`) to prevent loops or rogue Root Bridge attacks." },
      { id: "C", text: "The port drops only the BPDUs and remains in Forwarding state", why: "That describes BPDU Filter (when applied on an interface), NOT BPDU Guard." },
      { id: "D", text: "The switch automatically reboots to protect the topology", why: "Switches never reboot due to an unexpected BPDU; only the offending interface is err-disabled." }
    ],
    correct: ["B"],
    explanation: "PortFast skips Listening/Learning so end hosts get DHCP immediately. Always pair PortFast with BPDU Guard (`spanning-tree bpduguard enable`) so any switch plugged into an access port triggers `err-disabled`.",
    tip: "BPDU Guard = Err-disable on ANY BPDU. Root Guard = Root-inconsistent (blocking) ONLY on superior BPDUs."
  },
  {
    id: "D2-12",
    domain: "d2",
    subtopic: "Spanning Tree (STP)",
    difficulty: "medium",
    type: "cli",
    objective: "2.5",
    prompt: "CLI / Written Answer: Enter the global configuration command to ensure SW1 automatically lowers its STP priority to become the primary Root Bridge for VLAN 10.",
    exhibit: "SW1(config)# ?",
    acceptedAnswers: ["spanning-tree vlan 10 root primary"],
    placeholder: "Type the IOS global config command",
    hint: "Uses `spanning-tree vlan 10 root ...`",
    explanation: "`spanning-tree vlan 10 root primary` sets SW1's priority to 24576 (or 4096 below the current root if the current root is <= 24576). Use `root secondary` on your backup distribution switch (sets priority to 28672).",
    wrongExamples: [
      { answer: "spanning-tree vlan 10 root secondary", why: "Makes SW1 the backup Root Bridge (priority 28672), not the primary." },
      { answer: "spanning-tree portfast default", why: "Enables PortFast on all access ports; does not affect Root Bridge election." },
      { answer: "spanning-tree vlan 10 priority 1000", why: "Invalid! STP priority must be a multiple of 4096 (0, 4096, 8192, 12288, ...)." }
    ],
    tip: "Valid STP priorities are multiples of 4096. `root primary` = macro that chooses 24576 (or lower automatically)."
  },
  {
    id: "D2-13",
    domain: "d2",
    subtopic: "Wireless Architecture",
    difficulty: "medium",
    type: "single",
    objective: "2.6",
    prompt: "In a Cisco split-MAC wireless architecture using a Wireless LAN Controller (WLC) and Lightweight Access Points (LAPs), which protocol builds the encrypted control/data tunnel between each AP and the WLC?",
    options: [
      { id: "A", text: "CAPWAP", why: "Correct! Control and Provisioning of Wireless Access Points (CAPWAP) uses UDP 5246 (control, DTLS encrypted) and UDP 5247 (data) to connect Lightweight APs to the WLC." },
      { id: "B", text: "LACP", why: "LACP bundles wired Ethernet links into an EtherChannel; it has nothing to do with AP-to-WLC tunnels." },
      { id: "C", text: "GRE only", why: "While GRE can tunnel traffic across networks, Cisco LAPs specifically use CAPWAP to communicate with WLCs." },
      { id: "D", text: "802.1Q", why: "802.1Q tags wired VLAN traffic on switch trunks; it does not tunnel lightweight AP management to a WLC." }
    ],
    correct: ["A"],
    explanation: "In split-MAC mode, real-time tasks (beacons, RF frames, ACKs) stay on the LAP, while management tasks (roaming, authentication, QoS, RF planning, firmware) are centralized on the WLC over CAPWAP (UDP 5246/5247).",
    tip: "Remember CAPWAP ports: 5246 = Control (encrypted with DTLS), 5247 = Data."
  },
  {
    id: "D2-14",
    domain: "d2",
    subtopic: "Wireless Architecture",
    difficulty: "easy",
    type: "single",
    objective: "2.6",
    prompt: "Which Cisco AP operating mode allows a branch Lightweight AP to continue forwarding local client traffic directly to the local VLAN even if the WAN link to the central WLC fails?",
    options: [
      { id: "A", text: "Sniffer mode", why: "Sniffer mode captures raw 802.11 RF frames for Wireshark analysis and does not serve wireless clients." },
      { id: "B", text: "FlexConnect mode", why: "Correct! FlexConnect (formerly H-REAP) lets branch APs switch wireless client data locally while authenticating via the central WLC—surviving WAN outages in Standalone mode." },
      { id: "C", text: "Rogue Detector mode", why: "Rogue Detector listens on the wired network to identify rogue AP MAC addresses and serves no clients." },
      { id: "D", text: "Monitor mode", why: "Monitor mode scans channels exclusively for IDS/IPS and rogue AP detection; it does not serve client traffic." }
    ],
    correct: ["B"],
    explanation: "FlexConnect is designed specifically for remote/branch offices where WAN bandwidth is limited or fragile. Local switching eliminates backhauling user traffic over the WAN to headquarters.",
    tip: "FlexConnect = Flexible branch AP (local switching + WAN outage survivability)."
  },
  {
    id: "D2-15",
    domain: "d2",
    subtopic: "Wireless Architecture",
    difficulty: "medium",
    type: "single",
    objective: "2.7",
    prompt: "What type of switch port connects a Lightweight AP operating in Local mode to an access switch?",
    options: [
      { id: "A", text: "An 802.1Q trunk port carrying every client SSID VLAN", why: "That is typically required for FlexConnect local switching or Autonomous APs, NOT Local mode LAPs—because Local mode tunnels all SSID traffic back to the WLC inside CAPWAP." },
      { id: "B", text: "An access port in the AP management VLAN", why: "Correct! In Local mode, every client packet is encapsulated inside CAPWAP back to the WLC, so the AP only needs a single untagged access port in its management VLAN." },
      { id: "C", text: "A routed Layer 3 port with OSPF enabled", why: "APs do not run OSPF with access switches." },
      { id: "D", text: "An EtherChannel trunk to the core switch", why: "Standard Local mode APs connect via a single access port (or redundant dual-port models, still not mandatory core EtherChannel)." }
    ],
    correct: ["B"],
    explanation: "Because a Local mode LAP tunnels ALL user SSID traffic to the WLC via CAPWAP, the switch port connected to that AP only needs to be an access port in the AP's management VLAN. The WLC itself connects via an 802.1Q trunk carrying all client VLANs!",
    tip: "Local mode AP = Access port! WLC = Trunk port! FlexConnect AP (local switching) = Trunk port!"
  },
  {
    id: "D2-16",
    domain: "d2",
    subtopic: "VLANs & Trunking",
    difficulty: "hard",
    type: "single",
    objective: "2.2",
    prompt: "Examine the partial output from `show interfaces trunk`. Why might PCs in VLAN 30 fail to communicate across this link?",
    exhibit: "Port        Mode         Encapsulation  Status        Native vlan\nGi0/1       on           802.1q         trunking      99\n\nPort        Vlans allowed on trunk\nGi0/1       1,10,20,99\n\nPort        Vlans in spanning tree forwarding state and not pruned\nGi0/1       1,10,20,99",
    options: [
      { id: "A", text: "The trunk failed to negotiate via DTP", why: "Status clearly shows `trunking` and Mode is `on`—the trunk is up and active." },
      { id: "B", text: "VLAN 30 is missing from the trunk's allowed VLAN list", why: "Correct! Under `Vlans allowed on trunk`, only 1, 10, 20, and 99 are permitted. VLAN 30 traffic is being dropped on the trunk." },
      { id: "C", text: "Native VLAN 99 cannot forward tagged VLANs", why: "Native VLAN simply indicates which VLAN travels untagged; tagged VLANs still cross normally." },
      { id: "D", text: "Spanning Tree blocked Gi0/1 completely", why: "VLANs 1, 10, 20, and 99 are all explicitly in the forwarding state." }
    ],
    correct: ["B"],
    explanation: "To fix this, run `switchport trunk allowed vlan add 30` on Gi0/1! Be careful NOT to omit the `add` keyword, because typing `switchport trunk allowed vlan 30` without `add` overwrites the list and removes VLANs 1, 10, 20, and 99!",
    tip: "BIG CCNA trap: Always use the keyword `add` (`switchport trunk allowed vlan add 30`) so you don't wipe existing production VLANs!"
  },
  {
    id: "D2-17",
    domain: "d2",
    subtopic: "VLANs & Trunking",
    difficulty: "easy",
    type: "single",
    objective: "2.1",
    prompt: "When a Cisco IP Phone sits between an access switch and a desktop PC, how are traffic flows separated on the single Ethernet cable?",
    options: [
      { id: "A", text: "The switch sends IP phone traffic untagged in the Data VLAN and PC traffic tagged in the Voice VLAN", why: "Backwards! Voice traffic from the IP Phone is tagged in the Voice VLAN (with CoS priority), while PC traffic passes untagged in the Data (access) VLAN." },
      { id: "B", text: "PC traffic travels untagged in the access (data) VLAN, and IP Phone voice traffic is 802.1Q-tagged in the voice VLAN", why: "Correct! The switch uses CDP/LLDP to instruct the phone which Voice VLAN to tag (and marks it with CoS 5 for QoS), while the PC plugged into the phone remains unaware of VLANs." },
      { id: "C", text: "Both PC and phone share the same VLAN because access ports cannot handle two VLANs", why: "An access port configured with `switchport voice vlan <ID>` forms a special mini-trunk carrying one untagged data VLAN + one tagged voice VLAN." },
      { id: "D", text: "The phone acts as a NAT router translating PC traffic", why: "Cisco IP Phones include an integrated 3-port Layer 2 switch, not a NAT router." }
    ],
    correct: ["B"],
    explanation: "Configuring both `switchport access vlan 10` and `switchport voice vlan 100` creates a pseudo-trunk on the access port: data = untagged VLAN 10, voice = 802.1Q tagged VLAN 100.",
    tip: "Remember: Voice VLAN = Tagged (Priority/QoS). Data VLAN = Untagged (PC doesn't tag)."
  },
  {
    id: "D2-18",
    domain: "d2",
    subtopic: "Spanning Tree (STP)",
    difficulty: "hard",
    type: "single",
    objective: "2.5",
    prompt: "Which metric does classic 802.1D STP assign as the default path cost for a 1 Gbps (GigabitEthernet) interface?",
    options: [
      { id: "A", text: "100", why: "100 is the default 802.1D path cost for a 10 Mbps Ethernet interface." },
      { id: "B", text: "19", why: "19 is the default 802.1D path cost for a 100 Mbps FastEthernet interface." },
      { id: "C", text: "4", why: "Correct! Classic STP costs: 10 Mbps = 100, 100 Mbps = 19, 1 Gbps = 4, 10 Gbps = 2." },
      { id: "D", text: "2", why: "2 is the default 802.1D path cost for a 10 Gbps interface." }
    ],
    correct: ["C"],
    explanation: "Memorize the short-mode (802.1D) STP link costs: 10 Mbps = 100, 100 Mbps = 19, 1 Gbps = 4, 10 Gbps = 2. Lower cost = preferred path to the Root Bridge.",
    tip: "Classic STP costs: 10M=100, 100M=19, 1G=4, 10G=2."
  },
  {
    id: "D2-19",
    domain: "d2",
    subtopic: "Wireless Architecture",
    difficulty: "medium",
    type: "single",
    objective: "2.8",
    prompt: "An administrator configuring a Cisco WLC needs to ensure remote WLC management access over SSH/HTTPS is isolated from corporate guest Wi-Fi traffic. Which WLC interface handles AP CAPWAP tunnels and controller management?",
    options: [
      { id: "A", text: "Service Port interface", why: "The Service Port is strictly for out-of-band management (not AP CAPWAP tunnels or routing)." },
      { id: "B", text: "Management interface", why: "Correct! The WLC Management interface terminates AP CAPWAP control/data tunnels, handles GUI/SSH management, and communicates with RADIUS/AAA servers." },
      { id: "C", text: "Virtual interface", why: "The Virtual interface is a fake internal IP (often 192.0.2.1 or 1.1.1.1) used for DHCP relay, mobility management, and captive portal web authentication—never for SSH management." },
      { id: "D", text: "Dynamic interface (Guest)", why: "Dynamic interfaces map specific WLANs (SSIDs) to user VLANs." }
    ],
    correct: ["B"],
    explanation: "WLC interfaces: Management = admin access + CAPWAP + AAA; Virtual = DHCP relay + WebAuth + mobility; Dynamic = per-VLAN WLAN mapping; Service Port = OOB management.",
    tip: "Management = APs + Admin + RADIUS. Dynamic = User SSIDs/VLANs. Virtual = Non-routed helper IP (e.g., 192.0.2.1)."
  },
  {
    id: "D2-20",
    domain: "d2",
    subtopic: "EtherChannel",
    difficulty: "easy",
    type: "single",
    objective: "2.4",
    prompt: "If four 1 Gbps links are bundled into a single EtherChannel, how does the switch distribute traffic across the member links?",
    options: [
      { id: "A", text: "Per-packet round-robin so a single TCP flow achieves 4 Gbps", why: "False! Per-packet load balancing risks out-of-order frame delivery. Standard EtherChannel uses hash-based flow load balancing." },
      { id: "B", text: "Load-balanced per flow using a hash of source/destination MAC, IP, or port values (so one single flow stays on one link up to 1 Gbps)", why: "Correct! Hashing keeps every packet of a single conversation on the same physical link to preserve frame order, while spreading multiple flows across all 4 Gbps." },
      { id: "C", text: "Active/Standby where only one link carries traffic and three stay blocked by STP", why: "False! STP treats the entire Port-channel logical interface as ONE single link, so all four links carry traffic simultaneously." },
      { id: "D", text: "Only broadcast traffic uses the extra links", why: "Unicast, multicast, and broadcast flows are all distributed across the active bundled links." }
    ],
    correct: ["B"],
    explanation: "EtherChannel prevents out-of-order delivery by hashing each flow (e.g., src-dst-ip, src-dst-mac, src-dst-port) onto one specific member link. Aggregate capacity is 4 Gbps across many simultaneous flows.",
    tip: "Configure the hash algorithm globally with `port-channel load-balance <method>`."
  },
  {
    id: "D2-21",
    domain: "d2",
    subtopic: "VLANs & Trunking",
    difficulty: "easy",
    type: "single",
    objective: "2.1",
    prompt: "Which VLAN range on a Cisco Catalyst switch is classified as the Normal Range?",
    options: [
      { id: "A", text: "1–1005", why: "Correct! Normal-range VLANs are 1–1005 (1 and 1002–1005 are default/legacy reserved). Extended-range VLANs are 1006–4094." },
      { id: "B", text: "1006–4094", why: "1006–4094 is the Extended VLAN range, stored in running-config (VTP transparent/v3 mode) rather than `vlan.dat`." },
      { id: "C", text: "1–255", why: "VLAN IDs are 12 bits wide (4,096 values), far larger than 255." },
      { id: "D", text: "0–4095", why: "0 and 4095 are reserved and cannot be assigned to normal switch ports." }
    ],
    correct: ["A"],
    explanation: "Normal VLANs = 1–1005 (stored in `vlan.dat` in flash). Extended VLANs = 1006–4094 (stored in running-config). VLANs 0 and 4095 are reserved.",
    tip: "Normal = 1–1005 (in `vlan.dat`). Extended = 1006–4094 (in `running-config`)."
  },
  {
    id: "D2-22",
    domain: "d2",
    subtopic: "CDP & LLDP",
    difficulty: "medium",
    type: "cli",
    objective: "2.3",
    prompt: "CLI / Written Answer: You want to disable CDP globally on a hardened Cisco router to reduce reconnaissance exposure. Enter the global configuration command.",
    exhibit: "R1(config)# ?",
    acceptedAnswers: ["no cdp run"],
    placeholder: "Type the IOS global config command",
    hint: "Negate the global CDP enable command.",
    explanation: "`no cdp run` disables CDP across the entire device. To disable it only on a single external-facing interface (e.g., ISP link), enter interface mode and run `no cdp enable`.",
    wrongExamples: [
      { answer: "no cdp enable", why: "Interface-level command! It only stops CDP on one port, not globally." },
      { answer: "no lldp run", why: "Disables LLDP globally, not CDP." },
      { answer: "clear cdp table", why: "Clears cached neighbor entries temporarily but keeps CDP running." }
    ],
    tip: "Global = `[no] cdp run` / `[no] lldp run`. Per-interface = `[no] cdp enable`."
  }
]);
