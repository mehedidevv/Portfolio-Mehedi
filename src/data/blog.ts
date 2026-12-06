// Blog posts shown in the Blog section. Newest first.
// body: one entry per paragraph; "## " starts a heading, ``` wraps a code block.
// cover: the code shown on the card; text inside <i>…</i> is highlighted in amber.

export interface BlogPost {
  title: string;
  tag: string;
  date: string;
  minutes: number;
  excerpt: string;
  cover: string;
  body: string[];
}

export const blogPosts: BlogPost[] = [
  {
    title: "Clean Architecture in Flutter with GetX, without the boilerplate",
    tag: "Flutter",
    date: "Nov 2026",
    minutes: 6,
    excerpt:
      "How I split domain, data and presentation in real client apps, and where I deliberately keep things simple so a feature still fits in one afternoon.",
    cover:
      "<i>lib/</i>\n  features/\n    orders/\n      <i>domain</i>/   entities · use_cases\n      <i>data</i>/     repos · sources\n      <i>ui</i>/       controller · views\n      orders_binding.dart",
    body: [
      "Clean Architecture has a reputation for turning a two-screen feature into twenty files. It does not have to. The goal is simple: business rules should not know about Flutter, HTTP or the local database, so they can be tested and changed on their own.",
      "## Feature-first, then layers",
      "I group code by feature first (auth, orders, profile) and only then split each feature into domain, data and ui. Everything about one feature lives in one folder, which matters far more day to day than a perfect global layer structure.",
      "```lib/features/orders/\n  domain/  order.dart, order_repository.dart\n  data/    order_repository_impl.dart, order_api.dart\n  ui/      orders_controller.dart, orders_view.dart\n  orders_binding.dart```",
      "## GetX bindings as the wiring",
      "Each feature gets one Binding that registers its dependencies lazily. Views never create repositories themselves; they ask for a controller, and the binding decides what sits behind it. Swapping the real API for a fake one in a test is a one-line change.",
      "```class OrdersBinding extends Bindings {\n  @override\n  void dependencies() {\n    Get.lazyPut(() => OrderApi(Get.find()));\n    Get.lazyPut<OrderRepository>(() => OrderRepositoryImpl(Get.find()));\n    Get.lazyPut(() => OrdersController(Get.find()));\n  }\n}```",
      "## Where I cut corners on purpose",
      "Not every screen needs a use case class. If a use case only forwards a call to the repository, the controller calls the repository interface directly. The rule I never break is the direction of dependencies: ui depends on domain, data implements domain, and domain depends on nothing.",
      "## What it buys you",
      "A REST endpoint can become a Socket.io stream without touching a single widget. New developers find things quickly because every feature looks the same. And when a client changes their mind about a flow, the change stays inside one folder.",
    ],
  },
  {
    title: "Real-time chat in Flutter with Socket.io: reconnects, rooms and unread counts",
    tag: "Realtime",
    date: "Oct 2026",
    minutes: 7,
    excerpt:
      "The demo works in ten minutes. Making it survive bad mobile networks, app restarts and two devices on one account takes a little more care.",
    cover:
      "socket = IO.io(url, IO.OptionBuilder()\n  .setTransports([<i>'websocket'</i>])\n  .setAuth({<i>'token'</i>: token})\n  .disableAutoConnect()\n  .build());\n\nsocket.onReconnect((_) => <i>resync</i>());",
    body: [
      "Most marketplace apps I build need chat: buyers negotiate, sellers answer, and both expect messages to arrive instantly. Socket.io makes the happy path easy. The work is in everything around it.",
      "## One connection, owned by a service",
      "I keep a single socket in a long-lived service rather than opening one per screen. Screens subscribe to streams the service exposes, so leaving and re-entering a chat never creates duplicate listeners or duplicate messages.",
      "```final socket = IO.io(baseUrl, IO.OptionBuilder()\n    .setTransports(['websocket'])\n    .setAuth({'token': token})\n    .disableAutoConnect()\n    .build());\nsocket.connect();```",
      "## Reconnects are normal, not an error",
      "Phones switch between Wi-Fi and mobile data all the time. On every reconnect the client re-joins its rooms and asks the server for anything newer than the last message id it has. The server, not the socket, is the source of truth.",
      "## Optimistic sends with a client id",
      "A sent message shows immediately with a pending state and a client-generated id. When the server echoes it back with the same id, the bubble is confirmed instead of duplicated. If the send fails, the user gets a retry button rather than a silent loss.",
      "## Unread counts that agree across devices",
      "Unread counts are computed on the server from a per-user read pointer, and the app only displays them. Marking a conversation as read moves the pointer, and every device the user is signed in on receives the update through the same socket.",
    ],
  },
  {
    title: "From laptop to server: Docker and a CI/CD pipeline for a Spring Boot API",
    tag: "DevOps",
    date: "Sep 2026",
    minutes: 6,
    excerpt:
      "A small multi-stage Dockerfile, one GitHub Actions workflow and a Linux host: the setup I use so every backend release ships the same way.",
    cover:
      "<i>FROM</i> eclipse-temurin:21-jdk <i>AS</i> build\nRUN ./mvnw -q package -DskipTests\n\n<i>FROM</i> eclipse-temurin:21-jre\nCOPY --from=build target/*.jar app.jar\n<i>ENTRYPOINT</i> [\"java\",\"-jar\",\"/app.jar\"]",
    body: [
      "\"It works on my machine\" stops being a problem once the machine is a container image. For the backends behind my apps, I want one artifact that is built once, tested, and run the same way everywhere.",
      "## A multi-stage Dockerfile",
      "The first stage has the full JDK and Maven and builds the jar. The second stage starts from a small JRE image and copies in only the jar, so the image that reaches the server has no build tools and no source code.",
      "```FROM eclipse-temurin:21-jdk AS build\nWORKDIR /src\nCOPY . .\nRUN ./mvnw -q package -DskipTests\n\nFROM eclipse-temurin:21-jre\nCOPY --from=build /src/target/*.jar /app.jar\nEXPOSE 8080\nENTRYPOINT [\"java\", \"-jar\", \"/app.jar\"]```",
      "## The pipeline",
      "Every push to main runs the tests, builds the image, tags it with the commit hash and pushes it to a registry. Deployment then pulls that exact tag on the server, so what was tested is what runs.",
      "```on:\n  push:\n    branches: [main]\njobs:\n  ship:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4\n      - run: ./mvnw -q test\n      - run: docker build -t $IMAGE:${{ github.sha }} .\n      - run: docker push $IMAGE:${{ github.sha }}```",
      "## On the Linux host",
      "The server runs the API and its database with Docker Compose, behind Nginx as a reverse proxy that terminates TLS. Secrets come from an environment file readable only by the deploy user, never from the image.",
      "## Rolling back",
      "Because every release is an immutable image tagged by commit, rolling back is just starting the previous tag. That single property has saved me more late nights than any monitoring tool.",
    ],
  },
  {
    title: "RHCSA lessons I use on every production Linux server",
    tag: "Linux",
    date: "Aug 2026",
    minutes: 5,
    excerpt:
      "systemd units, firewalld, SELinux contexts and growing a disk without downtime: the exam topics that turned out to matter most in real work.",
    cover:
      "$ systemctl enable --now <i>api.service</i>\n$ firewall-cmd --permanent --add-service=<i>https</i>\n$ restorecon -Rv /srv/app\n$ lvextend -r -L <i>+10G</i> /dev/vg0/data",
    body: [
      "Studying for the RHCSA felt like memorising commands. Running real servers showed me it was really about a handful of habits that keep a machine predictable.",
      "## Let systemd own the process",
      "Every long-running service gets a unit file with a restart policy, a dedicated user and its environment declared in one place. journalctl -u then gives me every log line for that service, with timestamps, without hunting through files.",
      "```[Service]\nUser=app\nEnvironmentFile=/etc/app/env\nExecStart=/usr/bin/java -jar /srv/app/app.jar\nRestart=on-failure\n\n[Install]\nWantedBy=multi-user.target```",
      "## Open only what you serve",
      "firewalld starts closed and I open services by name, permanently, then reload. SSH, HTTP and HTTPS are usually the whole list; databases listen on localhost or a private network only.",
      "## Fix SELinux, do not disable it",
      "When a service cannot read its files, the answer is almost always a wrong file context, not a broken policy. restorecon or a proper semanage fcontext rule fixes it, and the server keeps the protection SELinux gives.",
      "## Grow storage without downtime",
      "Putting data on LVM from day one means a full disk is a two-command fix: add or extend the physical volume, then lvextend with -r to grow the filesystem in the same step, while the service keeps running.",
    ],
  },
];
