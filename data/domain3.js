window.CCNA_QUESTIONS = (window.CCNA_QUESTIONS || []).concat([
  {
    id: "D3-01",
    domain: "d3",
    subtopic: "Routing Table Logic",
    difficulty: "medium",
    type: "single",
    objective: "3.1 / 3.2",
    prompt: "A router has the following entries in its routing table. Which route will it select to forward a packet destined for `10.10.20.45`?",
    exhibit: "R1# show ip route\nS    10.0.0.0/8 [1/0] via 192.168.1.1\nO    10.10.0.0/16 [110/20] via 192.168.2.1\nD    10.10.20.0/24 [90/3072] via 192.168.3.1\nO    10.10.20.32/27 [110/30] via 192.168.4.1",
    options: [
      { id: "A", text: "10.0.0.0/8 via 192.168.1.1 (Static, AD 1)", why: "Trap! Administrative Distance (AD) ONLY decides which route enters the routing table when two sources advertise the EXACT same prefix. For forwarding packets, longest prefix match ALWAYS wins." },
      { id: "B", text: "10.10.0.0/16 via 192.168.2.1 (OSPF, AD 110)", why: "A /16 matches 10.10.20.45, but /24 and /27 are more specific (longer prefixes)." },
      { id: "C", text: "10.10.20.0/24 via 192.168.3.1 (EIGRP, AD 90)", why: "AD 90 beats OSPF's AD 110 ONLY for identical prefixes. Here /27 is longer than /24." },
      { id: "D", text: "10.10.20.32/27 via 192.168.4.1 (OSPF, AD 110)", why: "Correct! 10.10.20.32/27 covers .32–.63 (matching .45) and has the longest prefix length (/27 beats /24, /16, and /8), regardless of AD or metric." }
    ],
    correct: ["D"],
    explanation: "Forwarding decision rule: ALWAYS pick the LONGEST PREFIX MATCH (highest /mask length) matching the destination IP. AD and metric are NOT consulted when comparing different prefix lengths.",
    tip: "CCNA Golden Rule: Different prefix lengths → Longest Prefix Match wins! Same exact prefix from two protocols → Lowest AD wins! Same protocol → Lowest Metric wins!"
  },
  {
    id: "D3-02",
    domain: "d3",
    subtopic: "Administrative Distance",
    difficulty: "easy",
    type: "single",
    objective: "3.2",
    prompt: "A router learns the exact same prefix `172.20.10.0/24` via OSPF, RIPv2, Internal EIGRP, and a Static Route. Which route will be installed in the routing table?",
    options: [
      { id: "A", text: "OSPF (AD 110)", why: "AD 110 loses to Internal EIGRP (90) and Static (1)." },
      { id: "B", text: "Internal EIGRP (AD 90)", why: "AD 90 beats OSPF (110) and RIP (120), but loses to a Static Route (AD 1)." },
      { id: "C", text: "Static Route (AD 1)", why: "Correct! Connected (0) is lowest; Static (1) beats every dynamic routing protocol (eBGP 20, Internal EIGRP 90, OSPF 110, IS-IS 115, RIP 120)." },
      { id: "D", text: "RIPv2 (AD 120)", why: "RIPv2 has the highest (least trustworthy) AD of the four choices listed." }
    ],
    correct: ["C"],
    explanation: "Lower Administrative Distance = higher trustworthiness. Exact AD list: Connected = 0, Static = 1, eBGP = 20, Internal EIGRP = 90, OSPF = 110, IS-IS = 115, RIP = 120, External EIGRP = 170, iBGP = 200.",
    tip: "Mnemonic for common ADs: C-S-eB-iE-O-I-R → 0, 1, 20, 90, 110, 115, 120."
  },
  {
    id: "D3-03",
    domain: "d3",
    subtopic: "Static & Floating Static",
    difficulty: "medium",
    type: "single",
    objective: "3.3",
    prompt: "An engineer wants to configure a backup (floating) static default route via ISP2 (`203.0.113.2`) that only enters the routing table if the primary OSPF default route (AD 110) disappears. Which command achieves this?",
    options: [
      { id: "A", text: "`ip route 0.0.0.0 0.0.0.0 203.0.113.2`", why: "Without an AD value, a static route defaults to AD 1, which immediately OVERRIDES OSPF (AD 110) and breaks the primary path." },
      { id: "B", text: "`ip route 0.0.0.0 0.0.0.0 203.0.113.2 120`", why: "Correct! Setting AD to 120 (anything higher than OSPF's AD 110) keeps this route floating in standby until the OSPF route is withdrawn." },
      { id: "C", text: "`ip route 0.0.0.0 0.0.0.0 203.0.113.2 90`", why: "AD 90 is LOWER than OSPF (110), so this route would immediately become active instead of serving as a backup." },
      { id: "D", text: "`ip route 0.0.0.0 0.0.0.0 203.0.113.2 255`", why: "AD 255 marks a route as completely unreachable/unbelievable—the router will NEVER install it, even if OSPF fails!" }
    ],
    correct: ["B"],
    explanation: "A floating static route uses a manually configured AD higher than the primary routing source (110 for OSPF → use e.g. 120 or 130). Never use 255 because IOS treats AD 255 as unusable.",
    tip: "Floating static AD rule: Pick a number strictly greater than the primary protocol's AD and less than 255."
  },
  {
    id: "D3-04",
    domain: "d3",
    subtopic: "Static & Floating Static",
    difficulty: "medium",
    type: "cli",
    objective: "3.3",
    prompt: "CLI / Written Answer: Enter the Cisco IOS global configuration command to create an IPv4 default static route pointing to next-hop IP `192.0.2.1`.",
    exhibit: "R1(config)# ?",
    acceptedAnswers: ["ip route 0.0.0.0 0.0.0.0 192.0.2.1"],
    placeholder: "Type the IOS static default route command",
    hint: "Syntax: `ip route <network> <mask> <next-hop>`",
    explanation: "`0.0.0.0 0.0.0.0` (the quad-zero route) matches any destination IPv4 address not matched by a more specific route in the routing table.",
    wrongExamples: [
      { answer: "ip default-gateway 192.0.2.1", why: "Used on Layer 2 switches (or routers with `no ip routing`), NOT when IP routing is enabled on a router." },
      { answer: "ipv6 route ::/0 192.0.2.1", why: "Mixes IPv6 command syntax with an IPv4 next-hop address." },
      { answer: "ip route 0.0.0.0 255.255.255.255 192.0.2.1", why: "Matches ONLY the exact host 0.0.0.0, not all networks." }
    ],
    tip: "IPv4 default = `0.0.0.0 0.0.0.0`. IPv6 default = `::/0`."
  },
  {
    id: "D3-05",
    domain: "d3",
    subtopic: "IPv6 Routing",
    difficulty: "medium",
    type: "single",
    objective: "3.3",
    prompt: "When configuring an IPv6 static route using the neighbor's Link-Local address (`FE80::2`) as the next hop on a multi-access Ethernet link, what else MUST be included in the command?",
    options: [
      { id: "A", text: "The exit interface (e.g., `GigabitEthernet0/1`)", why: "Correct! Because every interface on a router uses the FE80::/10 link-local prefix, IOS cannot determine which link leads to `FE80::2` unless you also specify the outgoing interface." },
      { id: "B", text: "The neighbor's MAC address", why: "ICMPv6 NDP resolves the neighbor's MAC address automatically; you do not hard-code it in a static route." },
      { id: "C", text: "The `wildcard` keyword", why: "IPv6 routes use slash prefix notation (`/64`), never wildcard masks." },
      { id: "D", text: "An Administrative Distance of 200", why: "IPv6 static routes default to AD 1 just like IPv4 static routes." }
    ],
    correct: ["A"],
    explanation: "Example: `ipv6 route 2001:db8:2::/64 GigabitEthernet0/1 FE80::2`. A Global Unicast next-hop doesn't require the exit interface, but a Link-Local next-hop ALWAYS does.",
    tip: "Also remember: before a Cisco router forwards IPv6 packets, you MUST run `ipv6 unicast-routing` globally!"
  },
  {
    id: "D3-06",
    domain: "d3",
    subtopic: "OSPFv2",
    difficulty: "easy",
    type: "single",
    objective: "3.4",
    prompt: "Which two multicast IPv4 addresses are used by OSPFv2 routers on broadcast multi-access Ethernet networks?",
    options: [
      { id: "A", text: "224.0.0.9 (all routers) and 224.0.0.10 (DR/BDR)", why: "Incorrect! 224.0.0.9 is RIPv2 and 224.0.0.10 is EIGRP." },
      { id: "B", text: "224.0.0.5 (All OSPF routers) and 224.0.0.6 (DR/BDR routers)", why: "Correct! 224.0.0.5 (`AllSPFRouters`) is used for Hellos and DR→DROther updates; 224.0.0.6 (`AllDRouters`) is used by DROthers sending LSUs to the DR/BDR." },
      { id: "C", text: "224.0.0.2 (all routers) and 224.0.0.102 (DR/BDR)", why: "Incorrect! 224.0.0.2 is HSRPv1/All Routers and 224.0.0.102 is HSRPv2." },
      { id: "D", text: "255.255.255.255 and 224.0.0.1", why: "OSPF never broadcasts to 255.255.255.255; 224.0.0.1 is All Hosts." }
    ],
    correct: ["B"],
    explanation: "OSPFv2 uses IP protocol number 89 (not TCP or UDP) and multicast addresses 224.0.0.5 (All OSPF routers) and 224.0.0.6 (DR & BDR only).",
    tip: "Remember: 5 = All OSPF routers, 6 = DR/BDR. IP Protocol 89!"
  },
  {
    id: "D3-07",
    domain: "d3",
    subtopic: "OSPFv2",
    difficulty: "medium",
    type: "single",
    objective: "3.4",
    prompt: "How does an OSPFv2 router select its Router ID (RID) during startup?",
    options: [
      { id: "A", text: "Lowest active physical interface IP, then loopback, then manual `router-id`", why: "Completely reversed! Manual config always wins first, and HIGHEST IP wins ties." },
      { id: "B", text: "1) Manually configured `router-id`, 2) Highest active Loopback IP, 3) Highest active physical interface IP", why: "Correct! Explicit `router-id A.B.C.D` has highest precedence, followed by highest up/up loopback IP, then highest up/up physical interface IP." },
      { id: "C", text: "Lowest MAC address on GigabitEthernet0/0", why: "That sounds like STP Bridge ID election, not OSPF Router ID." },
      { id: "D", text: "DHCP-assigned management IP address only", why: "OSPF prefers static/loopback/interface IPs and uses manual `router-id` first regardless of DHCP." }
    ],
    correct: ["B"],
    explanation: "OSPF RID selection order: 1) Manual `router-id` command under `router ospf <pid>`. 2) Highest IP on an up/up Loopback interface. 3) Highest IP on an up/up physical interface. Note: Changing a RID requires `clear ip ospf process` (or reload) to take effect!",
    tip: "STP = Lowest MAC wins. OSPF RID = Manual → Highest Loopback → Highest Physical!"
  },
  {
    id: "D3-08",
    domain: "d3",
    subtopic: "OSPFv2",
    difficulty: "medium",
    type: "multi",
    objective: "3.4",
    prompt: "Which THREE parameters must match between two OSPFv2 routers on a broadcast Ethernet link in order for them to form a neighbor adjacency? (Choose three.)",
    options: [
      { id: "A", text: "Hello and Dead interval timers", why: "Correct! On Ethernet broadcast links, defaults are 10s Hello / 40s Dead. If one side is changed, adjacency drops/fails to form." },
      { id: "B", text: "OSPF Process ID (e.g., `router ospf 1` vs `router ospf 2`)", why: "Incorrect! Process ID is strictly locally significant on each router and does NOT need to match." },
      { id: "C", text: "Area ID", why: "Correct! Both router interfaces on the shared segment must belong to the exact same OSPF Area (e.g., Area 0)." },
      { id: "D", text: "Subnet mask / IP subnet", why: "Correct! Both interfaces must share the same Layer 3 subnet and mask." },
      { id: "E", text: "OSPF Router ID", why: "Incorrect! Router IDs must be UNIQUE on every router—if two routers share the same RID, adjacency fails!" }
    ],
    correct: ["A", "C", "D"],
    explanation: "OSPF neighbor matching requirements: Area ID, Subnet/Mask, Hello & Dead timers, Authentication (type & password), Stub flag, and MTU (for ExStart/Exchange). Process ID does NOT need to match; Router ID MUST be unique.",
    tip: "Classic CCNA trick: OSPF Process ID is local only—routers with `ospf 1` and `ospf 99` happily form adjacencies!"
  },
  {
    id: "D3-09",
    domain: "d3",
    subtopic: "OSPFv2",
    difficulty: "hard",
    type: "single",
    objective: "3.4",
    prompt: "An engineer runs `show ip ospf neighbor` and sees a neighbor stuck in the `EXSTART/EXCHANGE` state repeatedly. What is the MOST common cause?",
    options: [
      { id: "A", text: "Hello/Dead timer mismatch", why: "Timer mismatch prevents neighbors from ever even appearing in `INIT` / `2-WAY`—they never reach `EXSTART`." },
      { id: "B", text: "Interface MTU mismatch between the two routers", why: "Correct! During `EXSTART`/`EXCHANGE`, routers exchange Database Description (DBD) packets containing their interface MTU. If the MTUs differ, adjacency gets stuck right there." },
      { id: "C", text: "Area ID mismatch", why: "Area ID mismatch causes Hellos to be silently dropped before any neighbor state forms." },
      { id: "D", text: "Passive interface enabled on one side", why: "A passive interface stops sending/receiving Hellos altogether, so the neighbor won't even show up." }
    ],
    correct: ["B"],
    explanation: "OSPF states: Down → Init → 2-Way (DR/BDR election) → ExStart → Exchange → Loading → Full. Getting stuck in ExStart/Exchange almost always points to an MTU mismatch (fix by matching MTUs or `ip ospf mtu-ignore`).",
    tip: "Remember: Stuck in `2-WAY/DROTHER` between two DROthers is NORMAL! Stuck in `EXSTART` = MTU mismatch!"
  },
  {
    id: "D3-10",
    domain: "d3",
    subtopic: "OSPFv2",
    difficulty: "medium",
    type: "single",
    objective: "3.4",
    prompt: "Two OSPF routers on an Ethernet link both have default interface priority (`1`), default router-ids (`R1: 1.1.1.1`, `R2: 2.2.2.2`), and R1 booted 10 minutes earlier. Later, R3 joins with priority `100` and RID `3.3.3.3`. Assuming no router restarts, which router is the Designated Router (DR)?",
    options: [
      { id: "A", text: "R3 (priority 100, RID 3.3.3.3)", why: "Trick question! OSPF DR/BDR election is NON-PREEMPTIVE! Even with a higher priority, R3 cannot steal the DR role from an already-elected DR." },
      { id: "B", text: "R1 (booted first, became DR when alone)", why: "Correct! Because OSPF DR/BDR election is non-preemptive, R1 became DR during startup, R2 became BDR when it joined, and R3 enters as DROther—even with priority 100!" },
      { id: "C", text: "R2 (RID 2.2.2.2)", why: "R2 joined after R1 had already elected itself DR (wait timer expired), so R2 became BDR." },
      { id: "D", text: "No DR is elected on Ethernet broadcast links", why: "DR/BDR election specifically occurs on Broadcast Multi-Access (Ethernet) and Non-Broadcast Multi-Access networks." }
    ],
    correct: ["B"],
    explanation: "OSPF DR/BDR election favors highest Priority (default 1; 0 = ineligible), then highest RID—BUT it is strictly NON-PREEMPTIVE. To force a new election, run `clear ip ospf process` on the existing DR/BDR.",
    tip: "Priority 0 prevents a router from ever becoming DR or BDR. Non-preemptive = first DR keeps its crown!"
  },
  {
    id: "D3-11",
    domain: "d3",
    subtopic: "OSPFv2",
    difficulty: "hard",
    type: "single",
    objective: "3.4",
    prompt: "By default, OSPFv2 uses a reference bandwidth of 100 Mbps (`cost = reference / interface bandwidth`). Why does this cause suboptimal routing on a modern network with both 1 Gbps and 10 Gbps links?",
    options: [
      { id: "A", text: "Both 1 Gbps and 10 Gbps interfaces compute to an OSPF cost of 1, making them look equal", why: "Correct! 100 / 1000 = 0.1 and 100 / 10000 = 0.01—both round UP to the minimum integer cost of 1! You must raise `auto-cost reference-bandwidth 10000` (or higher) consistently across all routers." },
      { id: "B", text: "OSPF refuses to form adjacencies on 10 Gbps interfaces", why: "OSPF forms adjacencies normally on 10G/40G/100G interfaces." },
      { id: "C", text: "10 Gbps links receive a cost of 0 and cause routing loops", why: "OSPF interface cost can never be 0; fractional values < 1 always round up to 1." },
      { id: "D", text: "1 Gbps links get cost 100 while 10 Gbps gets cost 10", why: "That would actually work properly—it only happens AFTER changing reference bandwidth to 100,000 Mbps (100 Gbps)." }
    ],
    correct: ["A"],
    explanation: "Default reference bandwidth (100 Mbps) treats FastEthernet (100M), Gigabit (1G), and 10GigE all as cost 1! Fix by configuring matching `auto-cost reference-bandwidth <Mbps>` (e.g., 100000) on EVERY OSPF router in the domain.",
    tip: "Formula: OSPF Cost = Reference Bandwidth ÷ Interface Bandwidth (minimum 1)."
  },
  {
    id: "D3-12",
    domain: "d3",
    subtopic: "OSPFv2",
    difficulty: "medium",
    type: "cli",
    objective: "3.4",
    prompt: "CLI / Written Answer: Inside `router ospf 1` config mode, enter the command to advertise network `10.10.10.0/24` into Area 0.",
    exhibit: "R1(config-router)# ?",
    acceptedAnswers: ["network 10.10.10.0 0.0.0.255 area 0", "net 10.10.10.0 0.0.0.255 area 0"],
    placeholder: "network <ip> <wildcard> area <id>",
    hint: "OSPF uses wildcard masks! The wildcard for /24 is `0.0.0.255`.",
    explanation: "OSPF `network 10.10.10.0 0.0.0.255 area 0` matches any local interface whose IP falls in 10.10.10.0–10.10.10.255, activates OSPF Hellos on it, and advertises its connected subnet into Area 0.",
    wrongExamples: [
      { answer: "network 10.10.10.0 255.255.255.0 area 0", why: "Used a subnet mask instead of a wildcard mask! (Though newer IOS auto-converts it in some versions, CCNA tests the wildcard mask `0.0.0.255`.)" },
      { answer: "network 10.10.10.0/24 area 0", why: "Slash CIDR notation is not valid syntax for the IOS OSPF `network` command." },
      { answer: "ip ospf 1 area 0", why: "Valid command, BUT it is configured under **interface** config mode (`config-if`), NOT `config-router` mode!" }
    ],
    tip: "Wildcard mask shortcut: subtract the subnet mask from `255.255.255.255`!"
  },
  {
    id: "D3-13",
    domain: "d3",
    subtopic: "OSPFv2",
    difficulty: "easy",
    type: "single",
    objective: "3.4",
    prompt: "What does the `passive-interface GigabitEthernet0/1` command accomplish inside OSPF configuration?",
    options: [
      { id: "A", text: "Shuts down GigabitEthernet0/1 completely", why: "False. The interface stays up/up and continues forwarding user traffic." },
      { id: "B", text: "Stops sending/receiving OSPF Hellos on Gi0/1 while still advertising that subnet into OSPF", why: "Correct! Use `passive-interface` on user LAN subnets where no OSPF neighbor exists—preventing rogue routers from forming adjacencies while keeping the LAN reachable." },
      { id: "C", text: "Removes Gi0/1's subnet from the OSPF routing table", why: "Incorrect. The connected subnet is STILL advertised to other OSPF neighbors." },
      { id: "D", text: "Makes the interface the default route for all neighbors", why: "Default route origination uses `default-information originate`, not `passive-interface`." }
    ],
    correct: ["B"],
    explanation: "Best practice: run `passive-interface default` under `router ospf` and then `no passive-interface <uplink>` only on true router-to-router links.",
    tip: "Passive interface = Still advertise the subnet, NO Hellos sent, NO neighbor formed!"
  },
  {
    id: "D3-14",
    domain: "d3",
    subtopic: "FHRP & HSRP",
    difficulty: "medium",
    type: "single",
    objective: "3.5",
    prompt: "In Cisco HSRP (Hot Standby Router Protocol), which parameter breaks the tie if two routers are configured with the exact same priority (default 100)?",
    options: [
      { id: "A", text: "Lowest interface IP address", why: "Opposite! In HSRP, HIGHER wins." },
      { id: "B", text: "Highest interface IP address", why: "Correct! HSRP elects the Active router based on: 1) Highest Priority (default 100), 2) Highest IPv4 address on that interface." },
      { id: "C", text: "Lowest MAC address", why: "Lowest MAC is STP, not HSRP." },
      { id: "D", text: "Lowest Router ID", why: "HSRP does not use OSPF Router IDs." }
    ],
    correct: ["B"],
    explanation: "HSRP defaults: Priority = 100, Preemption = DISABLED (must add `standby <grp> preempt`!), Hello = 3s, Hold = 10s, Virtual MAC (v1) = `0000.0c07.acXX` (XX = hex group number).",
    tip: "Higher is better in HSRP (Priority + IP). Remember: HSRP preemption is OFF by default, unlike VRRP where it is ON!"
  },
  {
    id: "D3-15",
    domain: "d3",
    subtopic: "FHRP & HSRP",
    difficulty: "hard",
    type: "single",
    objective: "3.5",
    prompt: "R1 is configured with `standby 10 priority 120` and R2 is configured with `standby 10 priority 100`. Neither router has `preempt` enabled. R1 reboots and comes back online after R2 has become Active. What happens?",
    options: [
      { id: "A", text: "R1 immediately reclaims the Active role because priority 120 > 100", why: "False! HSRP preemption is DISABLED by default, so R1 stays Standby even with a higher priority." },
      { id: "B", text: "R2 remains Active and R1 enters the Standby role", why: "Correct! Without `standby 10 preempt` on R1, R1 will NOT preempt the currently Active router (R2) when it finishes rebooting." },
      { id: "C", text: "Both routers share Active forwarding in equal-cost load balancing", why: "HSRP is Active/Standby (only one Active per group). GLBP handles Active/Active load balancing." },
      { id: "D", text: "Both routers drop into Init state due to priority conflict", why: "Differing priorities are completely normal and expected in HSRP." }
    ],
    correct: ["B"],
    explanation: "To ensure the higher-priority primary router automatically takes back the Active role after recovery, configure `standby <group> preempt` on it.",
    tip: "HSRPv1 multicast = `224.0.0.2`. HSRPv2 multicast = `224.0.0.102`. Both use UDP port 1985."
  },
  {
    id: "D3-16",
    domain: "d3",
    subtopic: "FHRP & HSRP",
    difficulty: "medium",
    type: "single",
    objective: "3.5",
    prompt: "Which First Hop Redundancy Protocol (FHRP) is an open IEEE/IETF standard rather than Cisco-proprietary?",
    options: [
      { id: "A", text: "HSRP", why: "HSRP (Hot Standby Router Protocol) is Cisco-proprietary." },
      { id: "B", text: "GLBP", why: "GLBP (Gateway Load Balancing Protocol) is Cisco-proprietary." },
      { id: "C", text: "VRRP", why: "Correct! Virtual Router Redundancy Protocol (VRRP, RFC 5798) is the vendor-neutral open standard supported across Cisco, Juniper, Arista, and Linux." },
      { id: "D", text: "EIGRP", why: "EIGRP is a dynamic routing protocol, not a First Hop Redundancy Protocol." }
    ],
    correct: ["C"],
    explanation: "FHRP comparison: HSRP (Cisco, Active/Standby, preempt off), VRRP (Open Standard, Master/Backup, preempt ON by default), GLBP (Cisco, Active/Active load balancing with AVG/AVF).",
    tip: "VRRP = Vendor-neutral (open standard). HSRP/GLBP = Cisco."
  },
  {
    id: "D3-17",
    domain: "d3",
    subtopic: "Routing Table Logic",
    difficulty: "medium",
    type: "single",
    objective: "3.1",
    prompt: "In Cisco IOS `show ip route` output, what does the code `L` next to `192.168.10.1/32` indicate?",
    options: [
      { id: "A", text: "A learned static route", why: "Static routes are marked with `S`." },
      { id: "B", text: "A local host route representing the exact IPv4 address assigned to the router's own interface", why: "Correct! Modern IOS automatically installs a `/32` `L` (Local) route alongside each `C` (Connected) subnet route to represent packets destined directly to the router itself." },
      { id: "C", text: "A legacy RIP route", why: "RIP routes are marked with `R`." },
      { id: "D", text: "A link-local IPv6 route", why: "Link-local FE80::/10 addresses do not appear as `L` entries in the IPv4 routing table." }
    ],
    correct: ["B"],
    explanation: "`C` = Connected subnet (e.g., 192.168.10.0/24). `L` = Local exact IP assigned to the router interface (e.g., 192.168.10.1/32). Both have AD 0.",
    tip: "Common `show ip route` codes: `C` Connected, `L` Local, `S` Static, `S*` Default static, `O` OSPF, `O IA` Inter-Area OSPF, `D` EIGRP, `R` RIP, `B` BGP."
  },
  {
    id: "D3-18",
    domain: "d3",
    subtopic: "Routing Table Logic",
    difficulty: "hard",
    type: "single",
    objective: "3.2",
    prompt: "A router sees two OSPF paths to `10.50.0.0/16` with the exact same total metric (cost 20). What does the router do by default?",
    options: [
      { id: "A", text: "Installs only the path with the higher next-hop IP", why: "Incorrect! OSPF supports Equal-Cost Multi-Path (ECMP) load balancing automatically." },
      { id: "B", text: "Installs both routes and performs Equal-Cost Multi-Path (ECMP) load balancing (up to 4 paths by default)", why: "Correct! When two paths from the same protocol tie in metric, Cisco IOS installs both (default `maximum-paths 4`) and load-balances traffic across them." },
      { id: "C", text: "Drops both routes as a routing loop", why: "Identical-cost alternate loop-free paths are valid and beneficial for redundancy and bandwidth." },
      { id: "D", text: "Runs variance to perform unequal-cost load balancing", why: "Unequal-cost load balancing via `variance` is unique to EIGRP—OSPF only does equal-cost load balancing." }
    ],
    correct: ["B"],
    explanation: "OSPF supports equal-cost load balancing (ECMP), defaulting to 4 equal-cost paths in Cisco IOS (configurable with `maximum-paths`). Unequal-cost load balancing is an EIGRP-only feature.",
    tip: "Equal-cost = OSPF/EIGRP/RIP/Static. Unequal-cost (`variance`) = EIGRP only!"
  },
  {
    id: "D3-19",
    domain: "d3",
    subtopic: "Inter-VLAN Routing",
    difficulty: "medium",
    type: "single",
    objective: "3.1",
    prompt: "When configuring Router-on-a-Stick (ROAS) on a Cisco router interface `GigabitEthernet0/0.20` for VLAN 20, which command is REQUIRED before assigning the IP address?",
    options: [
      { id: "A", text: "`switchport mode trunk`", why: "Routers do not use `switchport` commands on physical Layer 3 interfaces or subinterfaces." },
      { id: "B", text: "`encapsulation dot1Q 20`", why: "Correct! A router subinterface cannot accept an IP address until you specify the 802.1Q VLAN tag (`encapsulation dot1Q <vlan-id>`) it maps to." },
      { id: "C", text: "`vlan 20`", why: "`vlan 20` creates a VLAN in a switch database, not on a router subinterface." },
      { id: "D", text: "`ip routing`", why: "IP routing is enabled by default on Cisco routers (it is only needed on Layer 3 switches)." }
    ],
    correct: ["B"],
    explanation: "ROAS subinterface steps: 1) `no shutdown` on the parent physical interface (no IP on parent!). 2) `interface g0/0.20`. 3) `encapsulation dot1Q 20`. 4) `ip address 192.168.20.1 255.255.255.0`.",
    tip: "Never forget `no shutdown` on the parent interface (`g0/0`), and never assign an IP to `g0/0` if using subinterfaces for all VLANs (add `native` keyword for the native VLAN subinterface)."
  },
  {
    id: "D3-20",
    domain: "d3",
    subtopic: "Inter-VLAN Routing",
    difficulty: "medium",
    type: "cli",
    objective: "3.1",
    prompt: "CLI / Written Answer: On a Layer 3 Catalyst multilayer switch with SVIs configured for VLAN 10 and VLAN 20, what single global command enables routing between those SVIs?",
    exhibit: "CoreSW(config)# ?",
    acceptedAnswers: ["ip routing"],
    placeholder: "Type the global IOS command",
    hint: "Two words! Starts with `ip ...`",
    explanation: "Layer 3 switches come with `ip routing` disabled (or acting as L2 switches) until you run `ip routing` globally. Once enabled, the switch routes between all up/up SVIs (`interface vlan <id>`) and routed ports (`no switchport`).",
    wrongExamples: [
      { answer: "ipv6 unicast-routing", why: "Enables IPv6 routing, NOT IPv4 inter-VLAN routing." },
      { answer: "no switchport", why: "Interface-level command that turns a single Layer 2 port into a routed Layer 3 port." },
      { answer: "ip default-gateway", why: "Used only when `ip routing` is OFF (for Layer 2 management access)." }
    ],
    tip: "Multilayer switch checklist: `ip routing` + `interface vlan X` (up/up requires at least one access/trunk port in VLAN X!)."
  },
  {
    id: "D3-21",
    domain: "d3",
    subtopic: "OSPFv2",
    difficulty: "medium",
    type: "single",
    objective: "3.4",
    prompt: "What is the default OSPF network type on a point-to-point serial link (e.g., HDLC or PPP) vs. a GigabitEthernet LAN link?",
    options: [
      { id: "A", text: "Serial: Broadcast (DR elected) | Ethernet: Point-to-Point (no DR)", why: "Backwards! Ethernet is Broadcast (elects DR/BDR); serial PPP/HDLC is Point-to-Point (no DR/BDR)." },
      { id: "B", text: "Serial: Point-to-Point (no DR/BDR) | Ethernet: Broadcast (DR/BDR elected)", why: "Correct! Point-to-point links have only two routers so no DR/BDR is needed (10s/40s timers). Ethernet defaults to Broadcast and elects a DR and BDR." },
      { id: "C", text: "Both default to Non-Broadcast Multi-Access (NBMA)", why: "NBMA is the legacy default for Frame Relay, not Ethernet or PPP." },
      { id: "D", text: "Both default to Loopback type", why: "Loopback network type applies only to logical Loopback interfaces (advertised as /32)." }
    ],
    correct: ["B"],
    explanation: "On a point-to-point Ethernet link between just two routers, engineers often configure `ip ospf network point-to-point` to skip the 40-second DR/BDR wait timer and eliminate unnecessary Type 2 Network LSAs.",
    tip: "Loopback interfaces default to OSPF network type Loopback (always advertised as `/32`, even if configured as `/24`)!"
  },
  {
    id: "D3-22",
    domain: "d3",
    subtopic: "OSPFv2",
    difficulty: "easy",
    type: "single",
    objective: "3.4",
    prompt: "Which command generates and advertises a default route (`0.0.0.0/0`) into an OSPF domain from an ASBR edge router?",
    options: [
      { id: "A", text: "`default-information originate`", why: "Correct! Configured inside `router ospf <pid>`, it injects an External Type 2 (O*E2) default route—provided the router already has a default route in its RIB (add `always` to inject unconditionally)." },
      { id: "B", text: "`network 0.0.0.0 255.255.255.255 area 0`", why: "That enables OSPF on ALL local interfaces instead of advertising a default route to the ISP!" },
      { id: "C", text: "`ip route 0.0.0.0 0.0.0.0 ospf 1`", why: "Invalid IOS syntax—static routes point to next-hop IPs or exit interfaces, not routing protocols." },
      { id: "D", text: "`redistribute static default`", why: "Not standard syntax; `default-information originate` is the dedicated OSPF command." }
    ],
    correct: ["A"],
    explanation: "`default-information originate` requires an existing `0.0.0.0/0` route in the routing table. Adding `always` (`default-information originate always`) advertises it even if the default route temporarily disappears.",
    tip: "Look for `O*E2 0.0.0.0/0` in downstream routers' `show ip route` output!"
  },
  {
    id: "D3-23",
    domain: "d3",
    subtopic: "IPv6 Routing",
    difficulty: "easy",
    type: "single",
    objective: "3.3",
    prompt: "Which single global command MUST be executed on a Cisco router before it will forward IPv6 packets between interfaces or run OSPFv3?",
    options: [
      { id: "A", text: "`ip routing`", why: "Only applies to IPv4 routing." },
      { id: "B", text: "`ipv6 unicast-routing`", why: "Correct! By default on Cisco IOS, IPv6 packet forwarding and Router Advertisements (RAs) are disabled until you run `ipv6 unicast-routing`." },
      { id: "C", text: "`ipv6 enable`", why: "Interface-level command that assigns an automatic link-local address; does not turn on routing globally." },
      { id: "D", text: "`ipv6 route enable`", why: "Not a valid Cisco IOS command." }
    ],
    correct: ["B"],
    explanation: "Without `ipv6 unicast-routing`, a router behaves like an IPv6 host—it ignores static/dynamic routing lookups for transit IPv6 packets and will not send ICMPv6 Router Advertisements (RAs).",
    tip: "First command in every IPv6 router lab: `ipv6 unicast-routing`!"
  },
  {
    id: "D3-24",
    domain: "d3",
    subtopic: "Routing Table Logic",
    difficulty: "easy",
    type: "single",
    objective: "3.1",
    prompt: "What happens when a router receives a packet whose destination IP does not match any specific route AND there is no default route (`0.0.0.0/0`) in the routing table?",
    options: [
      { id: "A", text: "The router floods the packet out all interfaces like a switch", why: "Routers NEVER flood unknown Layer 3 unicast packets!" },
      { id: "B", text: "The router drops the packet and may send an ICMP Destination Unreachable message to the sender", why: "Correct! With no matching route (and no gateway of last resort), the router discards the packet and typically replies with ICMP Destination Unreachable (Host/Network Unreachable)." },
      { id: "C", text: "The router queues the packet indefinitely until OSPF learns a route", why: "Routers do not indefinitely buffer unroutable packets." },
      { id: "D", text: "The router sends an ARP broadcast across every interface", why: "ARP only resolves Layer 2 MAC addresses for directly attached subnets." }
    ],
    correct: ["B"],
    explanation: "Unlike switches (which flood unknown unicast frames), routers drop unroutable packets immediately and send ICMP Destination Unreachable (Type 3) back to the source IP.",
    tip: "Switch unknown unicast = FLOOD. Router no matching route = DROP (+ ICMP Unreachable)."
  },
  {
    id: "D3-25",
    domain: "d3",
    subtopic: "Static & Floating Static",
    difficulty: "medium",
    type: "single",
    objective: "3.3",
    prompt: "Why is configuring a static route with ONLY an exit interface (`ip route 10.2.0.0 255.255.0.0 GigabitEthernet0/1`) discouraged on multi-access Ethernet links?",
    options: [
      { id: "A", text: "It causes the router to ARP for every single destination IP in 10.2.0.0/16, relying on Proxy ARP and bloating the ARP cache", why: "Correct! On Ethernet multi-access segments without a next-hop IP, IOS assumes the entire remote subnet is directly attached and ARPs for every destination host—which fails if Proxy ARP is disabled!" },
      { id: "B", text: "IOS rejects exit-interface syntax on GigabitEthernet interfaces", why: "IOS accepts it syntactically, though it warns that performance may suffer." },
      { id: "C", text: "It sets the Administrative Distance to 120 instead of 1", why: "AD remains 1." },
      { id: "D", text: "It disables OSPF on the interface", why: "Static routes do not disable OSPF processes." }
    ],
    correct: ["A"],
    explanation: "Best practice on Ethernet links: always specify a **next-hop IP address** (or **fully specified** exit-interface + next-hop IP). Exit-interface-only is safe solely on true point-to-point serial links.",
    tip: "Ethernet static route = use Next-Hop IP (or both). Point-to-point serial = exit interface is fine."
  },
  {
    id: "D3-26",
    domain: "d3",
    subtopic: "OSPFv2",
    difficulty: "easy",
    type: "single",
    objective: "3.4",
    prompt: "In OSPF, what is the Backbone Area number that all other non-backbone areas must connect to in a standard multi-area design?",
    options: [
      { id: "A", text: "Area 1", why: "Area 1 is a regular non-backbone area." },
      { id: "B", text: "Area 0", why: "Correct! Area 0 (0.0.0.0) is the mandatory OSPF backbone area through which all inter-area traffic flows." },
      { id: "C", text: "Area 255", why: "Area 255 is just a normal arbitrary area number." },
      { id: "D", text: "Area 65535", why: "Area IDs are 32-bit values; 65535 is not the backbone." }
    ],
    correct: ["B"],
    explanation: "In a hierarchical multi-area OSPF design, every regular area must attach directly to Area 0 via an Area Border Router (ABR) to guarantee a loop-free inter-area topology.",
    tip: "Area 0 = Backbone Area (can also be written in dotted decimal as `0.0.0.0`)."
  },
  {
    id: "D3-27",
    domain: "d3",
    subtopic: "FHRP & HSRP",
    difficulty: "easy",
    type: "single",
    objective: "3.5",
    prompt: "What are the default HSRP Hello and Hold timers on Cisco IOS?",
    options: [
      { id: "A", text: "10s Hello / 40s Hold", why: "10s / 40s are the default OSPF timers on Ethernet links, not HSRP." },
      { id: "B", text: "3s Hello / 10s Hold", why: "Correct! HSRP sends Hello packets every 3 seconds and declares the Active router dead after 10 seconds without a Hello." },
      { id: "C", text: "1s Hello / 3s Hold", why: "1s / 3s are typical VRRP timers (1s Advertisement, ~3s Master Down)." },
      { id: "D", text: "60s Hello / 180s Hold", why: "60s / 180s are the default CDP advertisement and hold timers." }
    ],
    correct: ["B"],
    explanation: "Protocol timer cheat sheet: HSRP = 3s / 10s; OSPF (Ethernet) = 10s / 40s; CDP = 60s / 180s; LLDP = 30s / 120s.",
    tip: "Memorize timers side by side: HSRP 3/10, OSPF 10/40, LLDP 30/120, CDP 60/180!"
  },
  {
    id: "D3-28",
    domain: "d3",
    subtopic: "Routing Table Logic",
    difficulty: "medium",
    type: "single",
    objective: "3.1",
    prompt: "Look at the routing table snippet below. What does `[110/2]` represent in `O    10.1.2.0/24 [110/2] via 10.1.12.2`?",
    exhibit: "O    10.1.2.0/24 [110/2] via 10.1.12.2, 00:05:14, GigabitEthernet0/0",
    options: [
      { id: "A", text: "Administrative Distance 110 / Metric (OSPF Cost) 2", why: "Correct! In Cisco IOS `show ip route`, the bracketed pair is ALWAYS `[AD / Metric]`. Here 110 = OSPF AD, and 2 = cumulative OSPF cost." },
      { id: "B", text: "Metric 110 / Hop Count 2", why: "Reversed! AD is always first; OSPF does not use hop count as its metric." },
      { id: "C", text: "OSPF Area 110 / Process ID 2", why: "Neither Area ID nor Process ID is displayed inside the `[AD/Metric]` brackets." },
      { id: "D", text: "VLAN 110 / Prefix Priority 2", why: "VLAN IDs are not shown in `[AD/Metric]`." }
    ],
    correct: ["A"],
    explanation: "Every dynamic/static route entry displays `[Administrative Distance / Metric]`. Connected routes don't show brackets (AD 0, metric 0). For OSPF, the metric is cumulative cost.",
    tip: "Left of the slash = AD (trustworthiness). Right of the slash = Metric (cost/distance)."
  }
]);
