# Apache DolphinScheduler 3.4.2 用户基本功能手册

> 本手册面向日常使用者，仅介绍项目、工作流、任务、参数和告警的基本功能。
> 安装部署、升级扩缩容、API、系统运维、安全、集成和贡献指南等内容不在本手册范围内。

## 目录

1. [项目管理](#chapter-01)
2. [工作流定义](#chapter-02)
3. [工作流实例](#chapter-03)
4. [任务实例](#chapter-04)
5. [DolphinScheduler任务参数附录](#chapter-05)
6. [Shell](#chapter-06)
7. [SQL](#chapter-07)
8. [Python 节点](#chapter-08)
9. [存储过程节点](#chapter-09)
10. [HTTP 节点](#chapter-10)
11. [SPARK节点](#chapter-11)
12. [Flink节点](#chapter-12)
13. [MapReduce(MR) 节点](#chapter-13)
14. [DATAX 节点](#chapter-14)
15. [子流程节点](#chapter-15)
16. [Dependent 节点](#chapter-16)
17. [Conditions 节点](#chapter-17)
18. [Switch](#chapter-18)
19. [内置参数](#chapter-19)
20. [全局参数](#chapter-20)
21. [本地参数](#chapter-21)
22. [项目级别参数](#chapter-22)
23. [参数的引用](#chapter-23)
24. [参数优先级](#chapter-24)
25. [启动参数](#chapter-25)
26. [如何创建告警插件以及告警组](#chapter-26)
27. [Email](#chapter-27)

---

<a id="chapter-01"></a>

## 第 1 章：项目管理

### 创建项目

点击"项目管理"进入项目管理页面，点击“创建项目”按钮，输入项目名称，项目描述，点击“提交”，创建新的项目。

![project](Img_new/new_ui/dev/project/project-create.png)

### 项目工作组授权

在项目管理页面，点击“工作组授权”按钮，进入工作组授权页面，如下图所示，选择工作组，点击“分配WorkerGroup”，授权成功后，该项目可以访问该工作组。
![project-worker-group](Img_new/new_ui/dev/project/project-worker-group-auth.png)

### 项目首页

在项目管理页面点击项目名称链接，进入项目首页，如下图所示，项目首页包含该项目的任务实例状态统计、工作流实例状态统计、工作流定义统计。这几个指标的说明如下

- **任务实例状态统计**：在指定时间范围内，统计任务实例中状态为提交成功、正在运行、准备暂停、暂停、准备停止、停止、失败、成功、需要容错、kill、等待线程的个数
- **工作流实例状态统计**：在指定时间范围内，统计工作流实例中状态为提交成功、正在运行、准备暂停、暂停、准备停止、停止、失败、成功、需要容错、kill、等待线程的个数
- **工作流定义统计**：统计用户创建的工作流定义及管理员授予该用户的工作流定义

![project-overview](Img_new/new_ui/dev/project/project-overview.png)

---

<a id="chapter-02"></a>

## 第 2 章：工作流定义

### 创建工作流定义

- 点击项目管理->工作流->工作流定义，进入工作流定义页面，点击“创建工作流”按钮，进入**工作流DAG编辑**页面，如下图所示：

  ![workflow-dag](Img_new/new_ui/dev/project/workflow-dag.png)

- 工具栏中拖拽 <img src="Img_new/tasks/icons/shell.png" width="15"/> 到画板中，新增一个Shell任务,如下图所示：

  ![demo-shell-simple](Img_new/tasks/demo/shell.jpg)

- **添加 Shell 任务的参数设置：**

  1. 填写“节点名称”，“描述”，“脚本”字段；
  2. “运行标志”勾选“正常”，若勾选“禁止执行”，运行工作流不会执行该任务；
  3. 选择“任务优先级”：当 worker 线程数不足时，级别高的任务在执行队列中会优先执行，相同优先级的任务按照先进先出的顺序执行；
  4. 超时告警（非必选）：勾选超时告警、超时失败，填写“超时时长”，当任务执行时间超过**超时时长**，会发送告警邮件并且任务超时失败；
  5. 资源（非必选）：资源文件是资源中心->文件管理页面创建或上传的文件，如文件名为 `test.sh`，脚本中调用资源命令为 `sh test.sh`。注意调用需要使用资源的全路径；
  6. 自定义参数（非必填）；
  7. 点击"确认添加"按钮，保存任务设置。
- **配置任务之间的依赖关系：** 点击任务节点的右侧加号连接任务；如下图所示，任务 Node_B 和任务 Node_C 并行执行，当任务 Node_A 执行完，任务 Node_B、Node_C 会同时执行。

  ![workflow-dependent](Img_new/new_ui/dev/project/workflow-dependent.png)

- **实时任务的依赖关系：** 若DAG中包含了实时任务的组件，则实时任务的关联关系显示为虚线，在执行工作流实例的时候会跳过实时任务的执行

  ![workflow-dependent](Img_new/new_ui/dev/project/workflow-definition-with-stream-task.png)

- **删除依赖关系：** 点击右上角"箭头"图标<img src="Img_new/arrow.png" width="35"/>，选中连接线，点击右上角"删除"图标<img src="Img_new/delete.png" width="35"/>，删除任务间的依赖关系。

  ![workflow-delete](Img_new/new_ui/dev/project/workflow-delete.png)

- **保存工作流定义：** 点击”保存“按钮，弹出"设置DAG图名称"弹框，如下图所示，输入工作流定义名称，工作流定义描述，设置全局参数（选填，参考[全局参数](#chapter-20)），点击"添加"按钮，工作流定义创建成功。

  ![workflow-save](Img_new/new_ui/dev/project/workflow-save.png)

  > 其他类型任务，请参考 [任务节点类型和参数设置]

- **执行策略**
- `并行`：如果对于同一个工作流定义，同时有多个工作流实例，则并行执行工作流实例。
- `串行等待`：如果对于同一个工作流定义，同时有多个工作流实例，则串行执行工作流实例。
- `串行抛弃`：如果对于同一个工作流定义，已有正在运行的工作流实例，则抛弃后续生成的工作流实例，正在运行的实例不受影响。
- `串行优先`：如果对于同一个工作流定义，同时有多个工作流实例，则按照优先级串行执行工作流实例。

![workflow-execution-type](Img_new/new_ui/dev/project/workflow-execution-type.png)

### 工作流定义操作功能

点击项目管理->工作流->工作流定义，进入工作流定义页面，如下图所示:

![workflow-list](Img_new/new_ui/dev/project/workflow-list.png)

#### 单个工作流支持的操作

- **编辑：** 只能编辑"下线"的工作流定义。工作流DAG编辑同创建工作流定义。
- **运行：** 只有上线的工作流能运行。运行操作步骤见运行工作流
- **上线：** 工作流状态为"下线"时，上线工作流，只有"上线"状态的工作流能运行，但不能编辑。
- **下线：** 工作流状态为"上线"时，下线工作流，下线状态的工作流可以编辑，但不能运行。
- **定时：** 工作流设置定时，系统自动定时调度工作流运行。创建定时后的状态为"下线"，需要点击右边<img src="Img_new/scheduler_online.png" width="20"/>按钮上线定时才生效。定时操作步骤见[工作流定时](#工作流定时)
- **定时上线：** 定时调度上线，只能定时创建后且工作流状态为"上线"时才可点击。
- **定时下线：** 定时调度下线。
- **删除：** 删除工作流定义。在同一个项目中，只能删除自己创建的工作流定义，其他用户的工作流定义不能进行删除，如果需要删除请联系创建用户或者管理员。
- **下载：** 下载工作流定义到本地。
- **复制：** 在当前项目下，根据当前工作流复制出一个新的工作流，新工作流的名称会在原工作流名称的基础上加上后缀`_copy_<date>`。
- **导出：** 导出工作流定义json文件。
- **版本信息：** 查看工作流版本信息，可在版本信息列表中切换工作流版本。
- **树形图：** 以树形结构展示任务节点的类型及任务状态，如下图所示：

![workflow-tree](Img_new/new_ui/dev/project/workflow-tree.png)

#### 工作流批量操作

选中多个工作流后，可以在工作流定义列表底部执行批量操作，如下：

- **批量删除：** 批量删除多个工作流定义。
- **批量导出：** 批量导出多个工作流定义到一个json文件。
- **批量复制：** 批量复制多个工作流定义，可选择在哪个项目下生成复制的工作流。

### 运行工作流

- 点击项目管理->工作流->工作流定义，进入工作流定义页面，如下图所示，点击"上线"按钮<img src="Img_new/online.png" width="35"/>，上线工作流。

![workflow-online](Img_new/new_ui/dev/project/workflow-online.png)

- 点击”运行“按钮，弹出启动参数设置弹框，如下图所示，设置启动参数，点击弹框中的"运行"按钮，工作流开始运行，工作流实例页面生成一条工作流实例。

![workflow-run](Img_new/new_ui/dev/project/workflow-run.png)

工作流运行参数说明：

* 失败策略：当某一个任务节点执行失败时，其他并行的任务节点需要执行的策略。”继续“表示：某一任务失败后，等待其他同级任务节点正常执行完毕后结束工作流；”结束“表示：终止所有正在执行的任务，并终止整个工作流。
* 通知策略：当流程结束，根据流程状态发送流程执行信息通知邮件，包含任何状态都不发，成功发，失败发，成功或失败都发。
* 流程优先级：流程运行的优先级，分五个等级：最高（HIGHEST），高(HIGH),中（MEDIUM）,低（LOW），最低（LOWEST）。当 master 线程数不足时，级别高的流程在执行队列中会优先执行，相同优先级的流程按照先进先出的顺序执行。
* Worker 分组：该流程只能在指定的 worker 机器组里执行。默认是 Default，可以在任一 worker 上执行。
* 通知组：选择通知策略||超时报警||发生容错时，会发送流程信息或邮件到通知组里的所有成员。
* 启动参数: 在启动新的流程实例时，设置或覆盖全局参数的值。
* 补数：指运行指定日期范围内的工作流定义，根据补数策略生成对应的工作流实例，补数策略包括串行补数、并行补数 2 种模式。

  > 日期可以通过页面选择或者手动输入，日期范围是左关右关区间(startDate <= N <= endDate)

  * 串行补数：指定时间范围内，从开始日期至结束日期依次执行补数，依次生成多条流程实例；点击运行工作流，选择串行补数模式：例如从7月 9号到7月10号依次执行，依次在流程实例页面生成两条流程实例。

  ![workflow-serial](Img_new/new_ui/dev/project/workflow-serial.png)

  * 并行补数： 指定时间范围内，同时进行多天的补数，同时生成多条流程实例。手动输入日期：手动输入以逗号分割日期格式为 `yyyy-MM-dd HH:mm:ss` 的日期。点击运行工作流，选择并行补数模式：例如同时执行7月9号到7月10号的工作流定义，同时在流程实例页面生成两条流程实例(执行策略为串行时流程实例按照策略执行)。

  ![workflow-parallel](Img_new/new_ui/dev/project/workflow-parallel.png)

  * 并行度：是指在并行补数的模式下，最多并行执行的实例数。例如同时执行7月6号到7月10号的工作流定义，并行度为2，那么流程实例为：
    ![workflow-concurrency-from](Img_new/new_ui/dev/project/workflow-concurrency-from.png)

  ![workflow-concurrency](Img_new/new_ui/dev/project/workflow-concurrency.png)

  * 依赖模式：是否触发下游依赖节点依赖到当前工作流的工作流实例的补数（要求当前补数的工作流实例的定时状态为已上线，只会触发下游直接依赖到当前工作流的补数）。

  ![workflow-dependency](Img_new/new_ui/dev/project/workflow-dependency.png)

  * 日期选择：

    1. 通过页面选择日期：

    ![workflow-pageSelection](Img_new/new_ui/dev/project/workflow-pageSelection.png)

    2. 手动输入：

    ![workflow-input](Img_new/new_ui/dev/project/workflow-input.png)

  * 补数与定时配置的关系：

    1. `未配置定时`或`已配置定时并定时状态下线`：根据所选的时间范围结合定时默认配置(每天0点)进行补数，比如该工作流调度日期为7月7号到7月10号，流程实例为：

    ![workflow-unconfiguredTimingResult](Img_new/new_ui/dev/project/workflow-unconfiguredTimingResult.png)

    2. `已配置定时并定时状态上线`：根据所选的时间范围结合定时配置进行补数，比如该工作流调度日期为7月7号到7月10号，配置了定时（每日凌晨5点运行），流程实例为：

    ![workflow-configuredTiming](Img_new/new_ui/dev/project/workflow-configuredTiming.png)

    ![workflow-configuredTimingResult](Img_new/new_ui/dev/project/workflow-configuredTimingResult.png)

### 单独运行任务

- 右键选中任务，点击"启动"按钮(只有已上线的任务才能点击运行)

![workflow-task-run](Img_new/new_ui/dev/project/workflow-task-run.png)

- 弹出启动参数设置弹框，参数说明同运行工作流

![workflow-task-run-config](Img_new/new_ui/dev/project/workflow-task-run-config.png)

### 工作流定时

- 创建定时：点击项目管理->工作流->工作流定义，进入工作流定义页面，上线工作流，点击"定时"按钮<img src="Img_new/timing.png" width="35"/>,弹出定时参数设置弹框，如下图所示：

  ![workflow-time01](Img_new/new_ui/dev/project/workflow-time01.png)

- 选择起止时间。在起止时间范围内，定时运行工作流；不在起止时间范围内，不再产生定时工作流实例。

- 添加一个每隔 5 分钟执行一次的定时，如下图所示：

  ![workflow-time02](Img_new/new_ui/dev/project/workflow-time02.png)

- 失败策略、通知策略、流程优先级、Worker 分组、通知组、收件人、抄送人同工作流运行参数。

- 点击"创建"按钮，创建定时成功，此时定时状态为"**下线**"，定时需**上线**才生效。

- 定时上线：点击"定时上线"按钮<img src="Img_new/scheduler_online.png" width="30"/>，点击"上线"按钮，定时状态变为"上线"，如下图选中所示，工作流定时生效。
  ![workflow-time03](Img_new/new_ui/dev/project/workflow-time03.png)

- 查看定时：定时上线后可以通过"定时"按钮<img src="Img_new/timing.png" width="35"/>，查看当前定时情况。但是不可修改，如图所示。
  ![workflow-time04](Img_new/new_ui/dev/project/workflow-time04.png)

---

<a id="chapter-03"></a>

## 第 3 章：工作流实例

### 查看工作流实例

- 点击项目管理->工作流->工作流实例，进入工作流实例页面，如下图所示：

![workflow-instance](Img_new/new_ui/dev/project/workflow-instance.png)

- 点击工作流名称，进入DAG查看页面，查看任务执行状态，如下图所示。

![instance-state](Img_new/new_ui/dev/project/instance-state.png)

### 查看任务日志

- 进入工作流实例页面，点击工作流名称，进入DAG查看页面，双击任务节点，如下图所示：

![instance-log01](Img_new/new_ui/dev/project/instance-log01.png)

- 点击"查看日志"，弹出日志弹框，如下图所示,任务实例页面也可查看任务日志，参考[任务查看日志](#chapter-04)。

![instance-log02](Img_new/new_ui/dev/project/instance-log02.png)

### 查看任务历史记录

- 点击项目管理->工作流->工作流实例，进入工作流实例页面，点击工作流名称，进入工作流 DAG 页面;
- 双击任务节点，如下图所示，点击"查看历史"，跳转到任务实例页面，并展示该任务定义运行的任务实例列表

![instance-history](Img_new/new_ui/dev/project/instance-history.png)

### 查看运行参数

- 点击项目管理->工作流->工作流实例，进入工作流实例页面，点击工作流名称，进入工作流 DAG 页面;
- 点击左上角图标<img src="Img_new/run_params_button.png" width="35"/>，查看工作流实例的启动参数；点击图标<img src="Img_new/global_param.png" width="35"/>，查看工作流实例的全局参数和局部参数，如下图所示：

![instance-parameter](Img_new/new_ui/dev/project/instance-parameter.png)

### 工作流实例操作功能

点击项目管理->工作流->工作流实例，进入工作流实例页面，如下图所示：

![workflow-instance](Img_new/new_ui/dev/project/workflow-instance.png)

- **编辑：** 只能编辑 成功/失败/停止 状态的流程。点击"编辑"按钮或工作流实例名称进入 DAG 编辑页面，编辑后点击"保存"按钮，弹出保存 DAG 弹框，如下图所示，修改流程定义信息，在弹框中勾选"是否更新工作流定义"，保存后则将实例修改的信息更新到工作流定义；若不勾选，则不更新工作流定义。

  <p align="center">
  <img src="Img_new/editDag.png" width="80%" />
  </p>

- **重跑：** 重新执行已经终止的流程。

- **恢复失败：** 针对失败的流程，可以执行恢复失败操作，从失败的节点开始执行。

- **停止：** 对正在运行的流程进行**停止**操作，后台会先 `kill` worker 进程,再执行 `kill -9` 操作

- **暂停：** 对正在运行的流程进行**暂停**操作，系统状态变为**等待执行**，会等待正在执行的任务结束，暂停下一个要执行的任务。

- **恢复暂停：** 对暂停的流程恢复，直接从**暂停的节点**开始运行

- **删除：** 删除工作流实例及工作流实例下的任务实例

- **甘特图：** Gantt 图纵轴是某个工作流实例下的任务实例的拓扑排序，横轴是任务实例的运行时间,如图示：

![instance-gantt](Img_new/new_ui/dev/project/instance-gantt.png)

---

<a id="chapter-04"></a>

## 第 4 章：任务实例

### 批量任务实例

- 点击项目管理->工作流->任务实例，进入任务实例页面，如下图所示，点击工作流实例名称，可跳转到工作流实例DAG图查看任务状态。

![task-instance](Img_new/new_ui/dev/project/batch-task-instance.png)

- 查看日志：点击操作列中的“查看日志”按钮，可以查看任务执行的日志情况。

![task-log](Img_new/new_ui/dev/project/task-log.png)

### 实时任务实例

- 切换到实时任务实例页面，如下图所示：

![task-instance](Img_new/new_ui/dev/project/stream-task-instance.png)

- SavePoint：点击操作列中的SavePoint按钮，可以进行实时任务的SavePoint。
- Stop：点击操作列中的Stop按钮，可以停止该实时任务。

---

<a id="chapter-05"></a>

## 第 5 章：DolphinScheduler任务参数附录

`DolphinScheduler`任务插件有一些公共参数，我们将这些公共参数列在文档中供您查阅。每种任务都有如下的所有或者**部分**默认参数：

### 默认任务参数

| **任务参数** |                                                                     **描述**                                                                     |
|----------|------------------------------------------------------------------------------------------------------------------------------------------------|
| 任务名称     | 任务的名称，同一个工作流定义中的节点名称不能重复。                                                                                                                      |
| 运行标志     | 标识这个节点是否需要调度执行，如果不需要执行，可以打开禁止执行开关。                                                                                                             |
| 缓存执行     | 标识这个节点是否需要进行缓存，如果缓存，则对于相同标识（相同任务版本，相同任务定义，相同参数传入）的任务进行缓存，运行时若已经存在缓存过的任务时，不再重复执行，直接复用结果。                                                        |
| 描述       | 当前节点的功能描述。                                                                                                                                     |
| 任务优先级    | worker线程数不足时，根据优先级从高到低依次执行任务，优先级一样时根据先到先得原则执行。                                                                                                 |
| Worker分组 | 设置分组后，任务会被分配给worker组的机器机执行。若选择Default，则会随机选择一个worker执行。                                                                                        |
| 任务组名称    | 任务资源组，未配置则不生效。                                                                                                                                 |
| 组内优先级    | 一个任务组内此任务的优先级。                                                                                                                                 |
| 环境名称     | 配置任务执行的环境。                                                                                                                                     |
| 失败重试次数   | 任务失败重新提交的次数，可以在下拉菜单中选择或者手动填充。                                                                                                                  |
| 失败重试间隔   | 任务失败重新提交任务的时间间隔，可以在下拉菜单中选择或者手动填充。                                                                                                              |
| CPU 配额   | 为执行的任务分配指定的CPU时间配额，单位为百分比，默认-1代表不限制，例如1个核心的CPU满载是100%，16个核心的是1600%。 [task.resource.limit.state](../docs/docs/zh/architecture/configuration.md) |
| 最大内存     | 为执行的任务分配指定的内存大小，超过会触发OOM被Kill同时不会进行自动重试，单位MB，默认-1代表不限制。该功能由 [task.resource.limit.state](../docs/docs/zh/architecture/configuration.md) 控制。     |
| 超时告警     | 设置超时告警、超时失败。当任务超过"超时时长"后，会发送告警邮件并且任务执行失败。该功能由 [task.resource.limit.state](../docs/docs/zh/architecture/configuration.md) 控制。                   |
| 资源       | 任务执行时所需资源文件                                                                                                                                    |
| 前置任务     | 设置当前任务的前置（上游）任务。                                                                                                                               |
| 延时执行时间   | 任务延迟执行的时间，以分为单位                                                                                                                                |

---

<a id="chapter-06"></a>

## 第 6 章：Shell

### 综述

Shell 任务类型，用于创建 Shell 类型的任务并执行一系列的 Shell 脚本。worker 执行该任务的时候，会生成一个临时 shell 脚本，并使用与租户同名的 linux 用户执行这个脚本。

### 创建任务

- 点击 `项目管理 -> 项目名称 -> 工作流定义`，点击"创建工作流"按钮，进入 DAG 编辑页面。
- 从工具栏拖动 <img src="Img_new/tasks/icons/shell.png" width="15"/> 到画板中。

### 任务参数

- 默认参数说明请参考 [DolphinScheduler 任务参数附录](#chapter-05) 的 `默认任务参数` 一栏。
- 除上述默认参数，此任务没有其他参数

### 任务样例

#### 简单打印一行文字

该样例模拟了常见的简单任务，这些任务只需要一两行命令就能运行起来。我们以打印一行日志为例，该任务会在日志文件中打印一行
"This is a demo of shell task"

![demo-shell-simple](Img_new/tasks/demo/shell.jpg)

#### 使用自定义参数

该样例模拟了自定义参数任务。为了方便复用已有任务或应对动态需求，我们会使用变量来保证脚本的可复用性。本例中，我们首先在自定义脚本中定义了参数 "param_key"，并将其值设置为 "param_val"。然后在"脚本"中使用 echo 命令打印参数 "param_key"。保存并运行任务后，可以在日志中看到参数 "param_key" 对应的值 "param_val" 被打印出来。

![demo-shell-custom-param](Img_new/tasks/demo/shell_custom_param.jpg)

### 注意事项

Shell 任务类型通过解析任务日志是否包含 ```application_xxx_xxx``` 的内容来判断是否 Yarn 任务，如果是则会将相应的 ```application_id``` 的状态作为当前 Shell 节点的运行状态判断，此时如果操作停止工作流则会 Kill 相应的 ```application_id```

如果 Shell 任务中需要使用到用户自定义的脚本，可通过资源中心来上传对应的文件然后在 Shell 任务中引用他们，可参考：[文件管理](../docs/docs/zh/guide/resource/file-manage.md)。

---

<a id="chapter-07"></a>

## 第 7 章：SQL

### 综述

SQL任务类型，用于连接数据库并执行相应SQL。

### 创建数据源

可参考 [数据源配置](../docs/docs/zh/guide/installation/datasource-setting.md) `数据源中心`。

### 创建任务

- 点击项目管理-项目名称-工作流定义，点击"创建工作流"按钮，进入DAG编辑页面。
- 工具栏中拖动 <img src="Img_new/tasks/icons/sql.png" width="25"/> 到画板中，选择需要连接的数据源，即可完成创建。

### 任务参数

- 默认参数说明请参考[DolphinScheduler任务参数附录](#chapter-05)`默认任务参数`一栏。
- 数据源：选择对应的数据源
- sql类型：支持查询和非查询两种。
- 查询：支持 `DML select` 类型的命令，是有结果集返回的，可以指定邮件通知为表格、附件或表格附件三种模板；
- 非查询：支持 `DDL`全部命令 和 `DML update、delete、insert` 三种类型的命令；
- 默认采用`;\n`作为SQL分隔符,拆分成多段SQL语句执行。Hive的JDBC不支持一次执行多段SQL语句，请不要使用`;\n`。
- sql参数：输入参数格式为key1=value1;key2=value2…
- sql语句：SQL语句
- 自定义参数：SQL任务类型，而存储过程是自定义参数顺序，给方法设置值自定义参数类型和数据类型，同存储过程任务类型一样。区别在于SQL任务类型自定义参数会替换sql语句中${变量}。
- 前置sql:前置sql在sql语句之前执行。
- 后置sql:后置sql在sql语句之后执行。

### 任务样例

#### Hive表创建示例

##### 在hive中创建临时表并写入数据

该样例向hive中创建临时表`tmp_hello_world`并写入一行数据。选择SQL类型为非查询，在创建临时表之前需要确保该表不存在，所以我们使用自定义参数，在每次运行时获取当天时间作为表名后缀，这样这个任务就可以每天运行。创建的表名格式为：`tmp_hello_world_{yyyyMMdd}`。
**注意**：sql任务组件的hive应用是基于JDBC去调用，SQL statement 不支持多行执行，请注意不要在语句末尾使用';'。如果要执行多行语句请使用[Hive-Cli](../docs/docs/zh/guide/task/hive-cli.md)任务。

![hive-sql](Img_new/tasks/demo/hive-sql.png)

##### 运行该任务成功之后在hive中查询结果

登录集群使用`hive`命令或使用`beeline`、`JDBC`等方式连接`apache hive`进行查询，查询SQL为`select * from tmp_hello_world_{yyyyMMdd}`，请将`{yyyyMMdd}`替换为运行当天的日期，查询截图如下：

![hive-sql](Img_new/tasks/demo/hive-result.png)

#### 使用前置sql和后置sql示例

在前置sql中执行建表操作，在sql语句中执行操作，在后置sql中执行清理操作。

![pre_post_sql](Img_new/tasks/demo/pre_post_sql.png)

### 注意事项

* 注意SQL类型的选择，如果是INSERT等操作需要选择非查询类型。

---

<a id="chapter-08"></a>

## 第 8 章：Python 节点

### 综述

Python 任务类型，用于创建 Python 类型的任务并执行一系列的 Python 脚本。worker 执行该任务的时候，会生成一个临时python脚本，
并使用与租户同名的 linux 用户执行这个脚本。

### 创建任务

- 点击项目管理-项目名称-工作流定义，点击"创建工作流"按钮，进入DAG编辑页面。
- 工具栏中拖动 <img src="Img_new/tasks/icons/python.png" width="15"/> 到画板中，即可完成创建。

### 任务参数

- 默认参数说明请参考[DolphinScheduler任务参数附录](#chapter-05)`默认任务参数`一栏。

| **任务参数** |              **描述**               |
|----------|-----------------------------------|
| 脚本       | 用户开发的PYTHON程序                     |
| 自定义参数    | 是PYTHON局部的用户自定义参数，会替换脚本中以${变量}的内容 |

### 任务样例

#### 简单打印一行文字

该样例模拟了常见的简单任务，这些任务只需要简单的一两行命令就能运行起来。我们以打印一行日志为例，该任务仅会在日志文件中打印一行
"This is a demo of python task"

![demo-python-simple](Img_new/tasks/demo/python_ui_next.jpg)

```python
print("This is a demo of python task")
```

#### 使用自定义参数

该样例模拟了自定义参数任务，为了更方便的复用已有的任务，或者面对动态的需求时，我们会使用变量保证脚本的复用性。本例中，我们先在自定义脚本
中定义了参数 "param_key"，并将他的值设置为 "param_val"。接着在"脚本"中使用了 print 函数，将参数 "param_key" 打印了出来。当我们保存
并运行任务后，在日志中会看到将参数 "param_key" 对应的值 "param_val" 打印出来。

![demo-python-custom-param](Img_new/tasks/demo/python_custom_param_ui_next.jpg)

```python
print("${param_key}")
```

### 注意事项

None

---

<a id="chapter-09"></a>

## 第 9 章：存储过程节点

- 根据选择的数据源，执行存储过程。

> 拖动工具栏中的`PROCEDURE`任务节点到画板中，如下图所示：

<p align="center">
   <img src="Img_new/procedure_edit.png" width="80%" />
 </p>

- 前提：在该数据库里面创建存储过程，如：

```
CREATE PROCEDURE dolphinscheduler.test(in in1 INT, out out1 INT)
begin
	set out1=in1;
END
```

### 任务参数

- 默认参数说明请参考[DolphinScheduler任务参数附录](#chapter-05)`默认任务参数`一栏。

|   **任务参数**    |                                              **描述**                                              |
|---------------|--------------------------------------------------------------------------------------------------|
| 数据源           | 存储过程的数据源类型支持MySQL、POSTGRESQL、ORACLE，选择对应的数据源                                                     |
| SQL Statement | 调用存储过程，如 `call test(${in1},${out1});`                                                            |
| 自定义参数         | 存储过程的自定义参数类型支持IN、OUT两种，数据类型支持VARCHAR、INTEGER、LONG、FLOAT、DOUBLE、DATE、TIME、TIMESTAMP、BOOLEAN九种数据类型 |

---

<a id="chapter-10"></a>

## 第 10 章：HTTP 节点

### 综述

该节点用于执行 http 类型的任务，此外还支持 http 请求校验等功能。

### 创建任务

- 点击项目管理 -> 项目名称 -> 工作流定义，点击”创建工作流”按钮，进入 DAG 编辑页面：

- 拖动工具栏的 <img src="Img_new/tasks/icons/http_get.png" width="15"/> 任务节点到画板中。

### 任务参数

- 默认参数说明请参考 [DolphinScheduler 任务参数附录](#chapter-05) 的 `默认任务参数` 一栏。

| **任务参数** |               **描述**                |
|----------|-------------------------------------|
| 请求地址     | http 请求 URL                         |
| 请求类型     | 支持 GET、POST、PUT、DELETE              |
| 请求参数     | 支持 Parameter、Body、Headers           |
| 校验条件     | 支持默认响应码、自定义响应码、内容包含、内容不包含           |
| 校验内容     | 当校验条件选择自定义响应码、内容包含、内容不包含时，需填写校验内容   |
| 自定义参数    | 是 http 局部的用户自定义参数，会替换脚本中以 ${变量} 的内容 |

### 任务输出参数

| **任务参数** |       **描述**        |
|----------|---------------------|
| response | VARCHAR，HTTP 请求返回结果 |

可以在下游任务中使用 ${taskName.response} 引用任务输出参数。

例如，当前 task1 为 HTTP 任务，下游任务可以使用 `${task1.response}` 引用 task1 的输出参数

### 任务样例

HTTP 定义了与服务器交互的不同方法，最基本的方法有4种，分别是GET，POST, PUT, DELETE。这里我们使用 http 任务节点，演示使用 POST 向系统的登录页面发送请求，提交数据。

主要配置参数如下(以下参数均可通过内置参数替换)：

- URL：访问目标资源的地址，这里为系统的登录页面。
- 请求类型：GET、POST、PUT、DELETE
- Headers: 请求头信息，当前仅支持 application/json、application/x-www-form-urlencoded 格式，如输入其他格式默认会使用 application/json 格式。
- HTTP Parameters(GET、DELETE请求参数)
- HTTP Body(POST、PUT请求参数)
- 校验条件：默认响应码200、自定义响应码、内容包含、内容不包含
- 校验内容：校验条件为自定义响应码、内容包含、内容不包含时，需填写校验内容，校验内容为模糊匹配

![http_task](Img_new/tasks/demo/http_post.png)

---

<a id="chapter-11"></a>

## 第 11 章：SPARK节点

### 综述

Spark  任务类型用于执行 Spark 应用。对于 Spark 节点，worker 支持两个不同类型的 spark 命令提交任务：

(1) `spark submit` 方式提交任务。更多详情查看 [spark-submit](https://spark.apache.org/docs/latest/submitting-applications.html#launching-applications-with-spark-submit)。

(2) `spark sql` 方式提交任务。更多详情查看 [spark sql](https://spark.apache.org/docs/latest/sql-distributed-sql-engine-spark-sql-cli.html)。

### 创建任务

- 点击项目管理 -> 项目名称 -> 工作流定义，点击”创建工作流”按钮，进入 DAG 编辑页面：

- 拖动工具栏的 <img src="Img_new/tasks/icons/spark.png" width="15"/> 任务节点到画板中。

### 任务参数

- 默认参数说明请参考[DolphinScheduler任务参数附录](#chapter-05)`默认任务参数`一栏。
- 程序类型：支持 Java、Scala、Python 和 SQL 四种语言。
- 主函数的 Class：Spark 程序的入口 Main class 的全路径。
- 主程序包：执行 Spark 程序的 jar 包（通过资源中心上传）。
- Master：执行 Spark 集群的 Master Url。
- SQL脚本：Spark sql 运行的 .sql 文件中的 SQL 语句。
- 部署方式：(1) spark submit 支持 cluster、client 和 local 三种模式。
  (2) spark sql 支持 client 和 local 两种模式。
- 命名空间（集群）：若选择命名空间（集群），则以原生的方式提交至所选择 K8S 集群执行，未选择则提交至 Yarn 集群执行（默认）。
- 任务名称（可选）：Spark 程序的名称。
- Driver 核心数：用于设置 Driver 内核数，可根据实际生产环境设置对应的核心数。
- Driver 内存数：用于设置 Driver 内存数，可根据实际生产环境设置对应的内存数。
- Executor 数量：用于设置 Executor 的数量，可根据实际生产环境设置对应的内存数。
- Executor 内存数：用于设置 Executor 内存数，可根据实际生产环境设置对应的内存数。
- Yarn 队列：用于设置 Yarn 队列，默认使用 default 队列。
- 主程序参数：设置 Spark 程序的输入参数，支持自定义参数变量的替换。
- 选项参数：设置Spark命令的选项参数，例如`--jars`、`--files`、`--archives`、`--conf`。
- 资源：如果其他参数中引用了资源文件，需要在资源中选择指定。
- 自定义参数：是 Spark 局部的用户自定义参数，会替换脚本中以 ${变量} 的内容。

### 任务样例

#### spark submit

##### 执行 WordCount 程序

本案例为大数据生态中常见的入门案例，常应用于 MapReduce、Flink、Spark 等计算框架。主要为统计输入的文本中，相同的单词的数量有多少。

###### 在 DolphinScheduler 中配置 Spark 环境

若生产环境中要是使用到 Spark 任务类型，则需要先配置好所需的环境。配置文件如下：`bin/env/dolphinscheduler_env.sh`。

![spark_configure](Img_new/tasks/demo/spark_task01.png)

###### 上传主程序包

在使用 Spark 任务节点时，需要利用资源中心上传执行程序的 jar 包，可参考[资源中心](../docs/docs/zh/guide/resource/configuration.md)。

当配置完成资源中心之后，直接使用拖拽的方式，即可上传所需目标文件。

![resource_upload](Img_new/tasks/demo/upload_jar.png)

###### 配置 Spark 节点

根据上述参数说明，配置所需的内容即可。

![demo-spark-simple](Img_new/tasks/demo/spark_task02.png)

#### spark sql

##### 执行 DDL 和 DML 语句

本案例为创建一个视图表 terms 并写入三行数据和一个格式为 parquet 的表 wc 并判断该表是否存在。程序类型为 SQL。将视图表 terms 的数据插入到格式为 parquet 的表 wc。

![spark_sql](Img_new/tasks/demo/spark_sql.png)

### 注意事项：

注意：

JAVA 和 Scala 只用于标识，使用 Spark 任务时没有区别。如果应用程序是由 Python 开发的，那么可以忽略表单中的参数**Main Class**。参数**SQL脚本**仅适用于 SQL 类型，在 JAVA、Scala 和 Python 中可以忽略。

SQL 目前不支持 cluster 模式。

---

<a id="chapter-12"></a>

## 第 12 章：Flink节点

### 综述

Flink 任务类型，用于执行 Flink 程序。对于 Flink 节点：

1. 当程序类型为 Java、Scala 或 Python 时，worker 使用 Flink 命令提交任务 `flink run`。更多详情查看 [flink cli](https://nightlies.apache.org/flink/flink-docs-release-1.14/docs/deployment/cli/) 。

2. 当程序类型为 SQL 时，worker 使用`sql-client.sh` 提交任务。更多详情查看 [flink sql client](https://nightlies.apache.org/flink/flink-docs-master/docs/dev/table/sqlclient/) 。

### 创建任务

- 点击项目管理-项目名称-工作流定义，点击“创建工作流”按钮，进入 DAG 编辑页面；
- 拖动工具栏的 <img src="Img_new/tasks/icons/flink.png" width="15"/> 任务节点到画板中。

### 任务参数

- 默认参数说明请参考[DolphinScheduler任务参数附录](#chapter-05)`默认任务参数`一栏。

|    **任务参数**     |                                                                                                                   **描述**                                                                                                                   |
|-----------------|--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| 程序类型            | 支持 Java、Scala、 Python 和 SQL 四种语言                                                                                                                                                                                                           |
| 主函数的 Class      | Flink 程序的入口 Main Class 的**全路径**                                                                                                                                                                                                            |
| 主程序包            | 执行 Flink 程序的 jar 包（通过资源中心上传）                                                                                                                                                                                                               |
| 部署方式            | 支持 cluster、 local 和 application （Flink 1.11和之后的版本支持，参见 [Run an application in Application Mode](https://nightlies.apache.org/flink/flink-docs-release-1.11/ops/deployment/yarn_setup.html#run-an-application-in-application-mode)） 三种模式的部署 |
| 初始化脚本           | 用于初始化会话上下文的脚本文件                                                                                                                                                                                                                            |
| 脚本              | 用户开发的应该执行的 SQL 脚本文件                                                                                                                                                                                                                        |
| Flink 版本        | 根据所需环境选择对应的版本即可                                                                                                                                                                                                                            |
| 任务名称（选填）        | Flink 程序的名称                                                                                                                                                                                                                                |
| jobManager 内存数  | 用于设置 jobManager 内存数，可根据实际生产环境设置对应的内存数                                                                                                                                                                                                      |
| Slot 数量         | 用于设置 Slot 的数量，可根据实际生产环境设置对应的数量                                                                                                                                                                                                             |
| taskManager 内存数 | 用于设置 taskManager 内存数，可根据实际生产环境设置对应的内存数                                                                                                                                                                                                     |
| taskManager 数量  | 用于设置 taskManager 的数量，可根据实际生产环境设置对应的数量                                                                                                                                                                                                      |
| 并行度             | 用于设置执行 Flink 任务的并行度                                                                                                                                                                                                                        |
| Yarn 队列         | 用于设置 Yarn 队列，默认使用 default 队列                                                                                                                                                                                                               |
| 主程序参数           | 设置 Flink 程序的输入参数，支持自定义参数变量的替换                                                                                                                                                                                                              |
| 选项参数            | 设置Flink命令的选项参数，例如`-D`, `-C`, `-yt`                                                                                                                                                                                                         |
| 自定义参数           | 是 Flink 局部的用户自定义参数，会替换脚本中以 ${变量} 的内容                                                                                                                                                                                                       |

### 任务样例

#### 执行 WordCount 程序

本案例为大数据生态中常见的入门案例，常应用于 MapReduce、Flink、Spark 等计算框架。主要为统计输入的文本中，相同的单词的数量有多少。（Flink 的 Releases 附带了此示例作业）

##### 在 DolphinScheduler 中配置 flink 环境

若生产环境中要是使用到 flink 任务类型，则需要先配置好所需的环境。配置文件如下：`bin/env/dolphinscheduler_env.sh`。

![flink-configure](Img_new/tasks/demo/flink_task01.png)

##### 上传主程序包

在使用 Flink 任务节点时，需要利用资源中心上传执行程序的 jar 包，可参考[资源中心](../docs/docs/zh/guide/resource/configuration.md)。

当配置完成资源中心之后，直接使用拖拽的方式，即可上传所需目标文件。

![resource_upload](Img_new/tasks/demo/upload_jar.png)

##### 配置 Flink 节点

根据上述参数说明，配置所需的内容即可。

![demo-flink-simple](Img_new/tasks/demo/flink_task02.png)

#### 执行 FlinkSQL 程序

根据上述参数说明，配置所需的内容即可。

![demo-flink-sql-simple](Img_new/tasks/demo/flink_sql_test.png)

### 注意事项：

- Java 和 Scala 只是用来标识，没有区别，如果是 Python 开发的 Flink 则没有主函数的 class，其余的都一样。

- 使用 SQL 执行 Flink SQL 任务，目前只支持 Flink 1.13及以上版本。

---

<a id="chapter-13"></a>

## 第 13 章：MapReduce(MR) 节点

### 综述

MapReduce(MR) 任务类型，用于执行 MapReduce 程序。对于 MapReduce 节点，worker 会通过使用 Hadoop 命令 `hadoop jar` 的方式提交任务。更多详情查看 [Hadoop Command Manual](https://hadoop.apache.org/docs/r3.2.4/hadoop-project-dist/hadoop-common/CommandsManual.html#jar)。

### 创建任务

- 点击项目管理-项目名称-工作流定义，点击"创建工作流"按钮，进入 DAG 编辑页面。
- 拖动工具栏中的 <img src="Img_new/tasks/icons/mr.png" width="15"/> 任务节点到画板中，如下图所示：

### 任务参数

- 默认参数说明请参考[DolphinScheduler任务参数附录](#chapter-05)`默认任务参数`一栏。

#### JAVA/SCALA 程序

|  **任务参数**  |                  **描述**                  |
|------------|------------------------------------------|
| 程序类型       | 选择 JAVA/SCALA 语言                         |
| 主函数的 Class | 是 MapReduce 程序的入口 Main Class 的**全路径**    |
| 主程序包       | 执行 MapReduce 程序的 jar 包                   |
| 任务名称（选填）   | MapReduce 任务名称                           |
| Yarn 队列    | 设置 Yarn 队列，默认使用 default                  |
| 命令行参数      | 是设置 MapReduce 程序的输入参数，支持自定义参数变量的替换       |
| 其他参数       | 支持 –D、-files、-libjars、-archives 格式       |
| 自定义参数      | 是 MapReduce 局部的用户自定义参数，会替换脚本中以 ${变量} 的内容 |

#### Python 程序

| **任务参数** |                                                                                                                                    **描述**                                                                                                                                    |
|----------|------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| 程序类型     | 选择 Python 语言                                                                                                                                                                                                                                                                 |
| 主 jar 包  | 是运行 MapReduce 的 Python jar 包                                                                                                                                                                                                                                                 |
| 其他参数     | 支持 –D、-mapper、-reducer、-input  -output格式，这里可以设置用户自定义参数的输入，比如：-mapper  "mapper.py 1"  -file mapper.py   -reducer reducer.py  -file reducer.py –input /journey/words.txt -output /journey/out/mr/${currentTimeMillis}，其中 -mapper 后的 mapper.py 1是两个参数，第一个参数是 mapper.py，第二个参数是 1 |
| 自定义参数    | 是 MapReduce 局部的用户自定义参数，会替换脚本中以 ${变量} 的内容                                                                                                                                                                                                                                     |

### 任务样例

#### 执行 WordCount 程序

该样例为 MapReduce 应用中常见的入门类型，主要为统计输入的文本中，相同单词的数量有多少。

##### 在 DolphinScheduler 中配置 MapReduce 环境

若生产环境中要是使用到 MapReduce 任务类型，则需要先配置好所需的环境。配置文件如下：`bin/env/dolphinscheduler_env.sh`。

![mr_configure](Img_new/tasks/demo/mr_task01.png)

##### 上传主程序包

在使用 MapReduce 任务节点时，需要利用资源中心上传执行程序的 jar 包。可参考[资源中心](../docs/docs/zh/guide/resource/configuration.md)。

当配置完成资源中心之后，直接使用拖拽的方式，即可上传所需目标文件。

![resource_upload](Img_new/tasks/demo/upload_jar.png)

##### 配置 MapReduce 节点

根据上述参数说明，配置所需的内容即可。

![demo-mr-simple](Img_new/tasks/demo/mr_task02.png)

---

<a id="chapter-14"></a>

## 第 14 章：DATAX 节点

### 综述

DataX 任务类型，用于执行 DataX 程序。对于 DataX 节点，worker 会通过执行 `${DATAX_LAUNCHER}` 来解析传入的 json 文件。

执行 datax 任务前需要在环境变量或者 `dolphinshceduler_env.sh` 中配置 `PYTHON_LAUNCHER` 和 `DATAX_LAUNCHER`，部分 datax 发行版只支持 python2.7。

### 创建任务

- 点击项目管理 -> 项目名称 -> 工作流定义，点击“创建工作流”按钮，进入 DAG 编辑页面；
- 拖动工具栏的<img src="Img_new/tasks/icons/datax.png" width="15"/> 任务节点到画板中。

### 任务参数

- 默认参数说明请参考[DolphinScheduler任务参数附录](#chapter-05)`默认任务参数`一栏。

| **任务参数** |                                                **描述**                                                 |
|----------|-------------------------------------------------------------------------------------------------------|
| json     | DataX 同步的 json 配置文件                                                                                   |
| 资源       | 在使用自定义json中如果集群开启了kerberos认证后，datax读取或者写入hdfs、hbase等插件时需要使用相关的keytab，xml文件等，则可使用改选项。资源中心-文件管理上传或创建的文件 |
| 自定义参数    | sql 任务类型，而存储过程是自定义参数顺序的给方法设置值自定义参数类型和数据类型同存储过程任务类型一样。区别在于SQL任务类型自定义参数会替换 sql 语句中 ${变量}                |
| 数据源      | 选择抽取数据的数据源                                                                                            |
| sql 语句   | 目标库抽取数据的 sql 语句，节点执行时自动解析 sql 查询列名，映射为目标表同步列名，源表和目标表列名不一致时，可以通过列别名（as）转换                              |
| 目标库      | 选择数据同步的目标库                                                                                            |
| 目标库前置    | 前置 sql 在 sql 语句之前执行（目标库执行）                                                                            |
| 目标库后置    | 后置 sql 在 sql 语句之后执行（目标库执行）                                                                            |
| 限流（字节数）  | 限制查询的字节数                                                                                              |
| 限流（记录数）  | 限制查询的记录数                                                                                              |

### 任务样例

该样例演示为从 Hive 数据导入到 MySQL 中。

#### 在 DolphinScheduler 中配置 DataX 环境

若生产环境中要是使用到 DataX 任务类型，则需要先配置好所需的环境。配置文件如下：`/dolphinscheduler/conf/env/dolphinscheduler_env.sh`。

![datax_task01](Img_new/tasks/demo/datax_task01.png)

当环境配置完成之后，需要重启 DolphinScheduler。

#### 配置 DataX 任务节点

由于默认的的数据源中并不包含从 Hive 中读取数据，所以需要自定义 json，可参考：[HDFS Writer](https://github.com/alibaba/DataX/blob/master/hdfswriter/doc/hdfswriter.md)。其中需要注意的是 HDFS 路径上存在分区目录，在实际情况导入数据时，分区建议进行传参，即使用自定义参数。

在编写好所需的 json 之后，可按照下图步骤进行配置节点内容。

![datax_task02](Img_new/tasks/demo/datax_task02.png)

#### 查看运行结果

![datax_task03](Img_new/tasks/demo/datax_task03.png)

### 注意事项：

若默认提供的数据源不满足需求，可在自定义模板选项中，根据实际使用环境来配置 DataX 的 writer 和 reader，可参考：https://github.com/alibaba/DataX

---

<a id="chapter-15"></a>

## 第 15 章：子流程节点

### 综述

子流程节点，就是把外部的某个工作流定义当做一个节点去执行。

### 创建任务

- 点击项目管理 -> 项目名称 -> 工作流定义，点击”创建工作流”按钮，进入 DAG 编辑页面：

- 拖动工具栏的 <img src="Img_new/tasks/icons/sub_workflow.png" width="15"/> 任务节点到画板中。

### 任务参数

- 默认参数说明请参考[DolphinScheduler任务参数附录](#chapter-05)`默认任务参数`一栏。

| **任务参数** |                 **描述**                 |
|----------|----------------------------------------|
| 子节点      | 是选择子流程的工作流定义，右上角进入该子节点可以跳转到所选子流程的工作流定义 |

### 任务样例

该样例模拟了常见的任务类型，这里我们使用子结点任务调用 [Shell](#chapter-06) 打印出 ”hello world“。即将一个 shell 任务当作子结点来执行。

#### 创建 shell 任务

创建一个 shell 任务，用于打印 “hello”。并为该工作流定义为 test_dag01。

![subworkflow_task01](Img_new/tasks/demo/subworkflow_task01.png)

#### 创建 sub_workflow 任务

在使用 sub_workflow 的过程中，需要创建所需的子结点任务，也就是我们第一步所创建的 test_dag01 工作流。然后如下图所示，在 ⑤ 的位置选择对应的子结点即可。

![subworkflow_task02](Img_new/tasks/demo/subworkflow_task02.png)

创建 sub_workflow 完成之后，再创建一个对应的 shell 任务，用于打印 “world”，并将二者连接起来。保存当前工作流，并上线运行，即可得到想要的结果。

![subworkflow_task03](Img_new/tasks/demo/subworkflow_task03.png)

### 注意事项

在使用 sub_workflow 调用子结点任务的时候，不需要保证定义的子结点为上线状态。

---

<a id="chapter-16"></a>

## 第 16 章：Dependent 节点

### 综述

Dependent 节点，就是**依赖检查节点**。比如 A 流程依赖昨天的 B 流程执行成功，依赖节点会去检查 B 流程在昨天是否有执行成功的实例。

### 创建任务

- 点击项目管理 -> 项目名称 -> 工作流定义，点击“创建工作流”按钮，进入 DAG 编辑页面；
- 拖动工具栏的<img src="Img_new/tasks/icons/dependent.png" width="15"/> 任务节点到画板中。

### 任务参数

- 默认参数说明请参考[DolphinScheduler任务参数附录](#chapter-05)`默认任务参数`一栏。

| **任务参数** |                    **描述**                    |
|----------|----------------------------------------------|
| 添加依赖     | 配置依赖的上游任务.                                   |
| 检查间隔     | 检查依赖的上游任务状态间隔，默认10s.                         |
| 依赖失败策略   | 失败: 依赖的上游任务失败当前任务直接失败；等待: 依赖的上游任务失败当前任务继续等待； |
| 依赖失败等待时间 | 当依赖失败策略选择等待时，当前任务等待的时间.                      |

### 任务样例

Dependent 节点提供了逻辑判断功能，可以按照逻辑来检测所依赖节点的执行情况。

支持两种依赖模式，包括依赖于工作流和依赖于任务。依赖于任务的模式分依赖工作流中的所有任务和依赖单个任务两种情况。
依赖工作流的模式会检查所依赖的工作流的状态；依赖所有任务的模式会检查工作流中所有任务的状态；
依赖单个任务的模式会检查所依赖的任务的状态。

当 Dependent 节点结果为 success 且参数传递选项为 true 时，Dependent 节点会将该依赖项的输出参数输出给下游任务。当多个依赖项的参数名称相同时涉及到参数的优先级问题，详见[参数优先级](#chapter-24)

例如，A 流程为周报任务，B、C 流程为天任务，A 任务需要 B、C 任务在上周执行成功，如图示：

![dependent_task01](Img_new/tasks/demo/dependent_task01.png)

例如，A 流程为周报任务，B、C 流程为天任务，A 任务需要 B 或 C 任务在上周执行成功，如图示：

![dependent_task02](Img_new/tasks/demo/dependent_task02.png)

假如，周报 A 同时还需要自身在上周二执行成功：

![dependent_task03](Img_new/tasks/demo/dependent_task03.png)

> **注意**: 依赖周期中的本周和本月代表的是自然周和自然月内的整个周期，即本周为周一到今天，1 号到 今天 为一个月，以此类推。

---

<a id="chapter-17"></a>

## 第 17 章：Conditions 节点

Conditions 是一个条件节点，根据上游任务运行状态，判断应该运行哪个下游任务。截止目前 Conditions 支持多个上游任务，但只支持两个下游任务。当上游任务数超过一个时，可以通过`且`以及`或`操作符实现复杂上游依赖

### 创建任务

- 点击项目管理-项目名称-工作流定义，点击“创建工作流”按钮，进入 DAG 编辑页面；
- 拖动工具栏中的<img src="Img_new/conditions.png" width="20"/>任务节点到画板中。

### 任务参数

- 默认参数说明请参考[DolphinScheduler任务参数附录](#chapter-05)`默认任务参数`一栏。

| **任务参数** |                                                                **描述**                                                                 |
|----------|---------------------------------------------------------------------------------------------------------------------------------------|
| 下游任务选择   | 根据前置任务的状态来跳转到对应的分支：成功分支 - 当上游运行成功时，运行成功选择的分支；失败分支 - 当上游运行失败时，运行失败选择的分支                                                                |
| 上游条件选择   | 可以为 Conditions 任务选择一个或多个上游任务：增加上游依赖 - 通过选择第一个参数选择对应的任务名称，通过第二个参数选择触发的 Conditions 任务的状态；上游任务关系选择 - 当有多个上游任务时，可以通过`且`以及`或`操作符实现任务的复杂关系。 |

### 相关任务

[switch](#chapter-18)：Condition节点主要依据上游节点的执行状态（成功、失败）执行对应分支。[Switch](#chapter-18)节点主要依据全局变量的值和用户所编写的表达式判断结果执行对应分支

### 任务样例

该样例通过使用 [Shell](#chapter-06) 任务来演示 Condition 任务的操作流程。

#### 1、创建工作流

进入工作流定义页面，然后分别创建如下任务节点：

- Node_A：Shell 任务，打印输出 ”hello world“，其主要作用是 Condition 的上游分支，根据其执行是否成功来触发对应的分支节点。
- Condition：Conditions 任务，根据上游任务的执行状态，来执行对应的分支。
- Node_Success：Shell 任务，打印输出 “success”，Node_A 执行成功的分支。
- Node_False：Shell 任务，打印输出 ”false“，Node_A 执行失败的分支。

![condition_task01](Img_new/tasks/demo/condition_task01.png)

#### 2、查看执行结果

当完成创建工作流之后，可以上线运行该工作流。在工作流实例页面可以查看到各个任务的执行状态。如下图所示：

![condition_task02](Img_new/tasks/demo/condition_task02.png)

上图中，任务状态标记为绿色对号的，即为成功执行的任务节点。

### 注意事项

- Conditions 任务支持多个上游任务，但只支持两个下游任务。
- Conditions 任务以及包含该任务的工作流不支持复制操作。
- Conditions 的前置任务不能连接其分支节点，会造成逻辑混乱，不符合 DAG 调度。如下图所示的情况是**错误**的。

![condition_task03](Img_new/tasks/demo/condition_task03.png)
![condition_task04](Img_new/tasks/demo/condition_task04.png)

---

<a id="chapter-18"></a>

## 第 18 章：Switch

Switch 是一个条件判断节点，依据[全局变量](#chapter-20)的值和用户所编写的表达式判断结果执行对应分支。
**注意**使用 javax.script.ScriptEngine.eval 执行表达式。

### 创建任务

点击项目管理 -> 项目名称 -> 工作流定义，点击"创建工作流"按钮，进入 DAG 编辑页面。
拖动工具栏中的 <img src="Img_new/switch.png" width="20"/> 任务节点到画板中即能完成任务创建。
**注意** switch 任务创建后，要先配置上下游，才能配置任务分支的参数。

### 任务参数

- 默认参数说明请参考[DolphinScheduler任务参数附录](#chapter-05)`默认任务参数`一栏。

| **任务参数** |                                 **描述**                                  |
|----------|-------------------------------------------------------------------------|
| 条件       | 可以为 switch 任务配置多个条件，当条件满足时，就会执行指定的分支，可以配置多个不同的条件来满足不同的业务，使用字符串判断时需要使用"" |
| 分支流转     | 默认的流转内容，当**条件**中的内容为全部不符合要求时，则运行**分支流转**中指定的分支                          |

### 任务样例

这里使用一个 switch 任务以及三个 shell 任务来演示。

#### 创建工作流

新建 switch 任务，以及下游的三个 shell 任务。shell 任务没有要求。
switch 任务需要和下游任务连线配置关系后，才可以进行下游任务的选择。

![switch_01](Img_new/tasks/demo/switch_01.png)

#### 设置条件

配置条件和默认分支，满足条件会走指定分支，都不满足则走默认分支。
图中如果变量的值为 "A" 则执行分支 taskA，如果变量的值为 "B" 则执行分支 taskB ，都不满足则执行 default。
由于switch任务类型不支持配置自定义参数，因此无需配置IN类型的局部变量X，即可直接使用上游节点的OUT类型输出X，请参考[参数传递](#chapter-23)。

![switch_02](Img_new/tasks/demo/switch_02.png)

条件使用了全局变量，请参考[全局变量](#chapter-20)。
这里配置全局变量的值为 A。

![switch_03](Img_new/tasks/demo/switch_03.png)

如果执行正确，那么 taskA 会被正确执行。

#### 执行

执行，并且查看是否符合预期。可以看到符合预期，执行了指定的下游任务 taskA。

![switch_04](Img_new/tasks/demo/switch_04.png)

---

<a id="chapter-19"></a>

## 第 19 章：内置参数

### 基础内置参数

|               变量名               |                 声明方式                 |                含义                |
|---------------------------------|--------------------------------------|----------------------------------|
| system.biz.date                 | `${system.biz.date}`                 | 日常调度实例定时的定时时间前一天，格式为 yyyyMMdd    |
| system.biz.curdate              | `${system.biz.curdate}`              | 日常调度实例定时的定时时间，格式为 yyyyMMdd       |
| system.datetime                 | `${system.datetime}`                 | 日常调度实例定时的定时时间，格式为 yyyyMMddHHmmss |
| system.task.execute.path        | `${system.task.execute.path}`        | 当前任务执行的绝对路径                      |
| system.task.instance.id         | `${system.task.instance.id}`         | 当前任务实例的ID                        |
| system.task.definition.name     | `${system.task.definition.name}`     | 当前任务所属任务定义的名称                    |
| system.task.definition.code     | `${system.task.definition.code}`     | 当前任务所属任务定义的code                  |
| system.workflow.instance.id     | `${system.workflow.instance.id}`     | 当前任务所属工作流实例ID                    |
| system.workflow.definition.name | `${system.workflow.definition.name}` | 当前任务所属工作流定义的名称                   |
| system.workflow.definition.code | `${system.workflow.definition.code}` | 当前任务所属工作流定义的code                 |
| system.project.name             | `${system.project.name}`             | 当前任务所在项目的名称                      |
| system.project.code             | `${system.project.code}`             | 当前任务所在项目的code                    |

### 衍生内置参数

- 支持代码中自定义变量名，声明方式：${变量名}。可以是引用 "系统参数"

- 我们定义这种基准变量为 \$[...] 格式的，\$[yyyyMMddHHmmss] 是可以任意分解组合的，比如：\$[yyyyMMdd], \$[HHmmss], \$[yyyy-MM-dd] 等

- 也可以通过以下两种方式：

  1.使用add_months()函数，该函数用于加减月份，
  第一个入口参数为[yyyyMMdd]，表示返回时间的格式
  第二个入口参数为月份偏移量，表示加减多少个月
  * 后 N 年：$[add_months(yyyyMMdd,12*N)]
  * 前 N 年：$[add_months(yyyyMMdd,-12*N)]
  * 后 N 月：$[add_months(yyyyMMdd,N)]
  * 前 N 月：$[add_months(yyyyMMdd,-N)]
  *******************************************
  2.直接加减数字
  在自定义格式后直接“+/-”数字
  * 后 N 周：$[yyyyMMdd+7*N]
  * 前 N 周：$[yyyyMMdd-7*N]
  * 后 N 天：$[yyyyMMdd+N]
  * 前 N 天：$[yyyyMMdd-N]
  * 后 N 小时：$[HHmmss+N/24]
  * 前 N 小时：$[HHmmss-N/24]
  * 后 N 分钟：$[HHmmss+N/24/60]
  * 前 N 分钟：$[HHmmss-N/24/60]
  *******************************************
  3.业务属性方式
  在自定义格式后直接“+/-”数字
  支持日志格式：所有日期表达式，例如：yyyy-MM-dd/yyyyMMddHHmmss
  * 当天：$[this_day(yyyy-MM-dd)]，如：2022-08-26 => 2022-08-26
  * 昨天：$[last_day(yyyy-MM-dd)]，如：2022-08-26 => 2022-08-25
  * 年的第N周，以周一为起点：$[year_week(yyyy-MM-dd)]，如：2022-08-26 => 2022-34
  * 年的第N周，以周N为起点：$[year_week(yyyy-MM-dd,N)]，如：N=5时 2022-08-26 => 2022-35
  * 前(-)/后(+) N 月第一天：$[month_first_day(yyyy-MM-dd,-N)]，如：N=1时 2022-08-26 => 2022-07-01
  * 前(-)/后(+) N 月最后一天：$[month_last_day(yyyy-MM-dd,-N)]，如：N=1时 2022-08-28 => 2022-07-31
  * 前(-)/后(+) N 周的周一：$[week_first_day(yyyy-MM-dd,-N)]，如：N=1 2022-08-26 => 2022-08-15
  * 前(-)/后(+) N 周的周日：$[week_last_day(yyyy-MM-dd,-N)]，如：N=1 2022-08-26 => 2022-08-21

---

<a id="chapter-20"></a>

## 第 20 章：全局参数

### 作用域

全局参数在工作流定义页面配置。

方向是 IN 的变量是针对**整个工作流**的所有任务节点都有效的参数。

方向是 OUT 的变量作为该工作流的输出参数，传递到父工作流中对应 SubProcess 任务的下游任务。

### 使用方式

具体的使用方式可结合实际的生产情况而定，这里演示为使用 Shell 任务打印出前一天的日期。

#### 创建 Shell 任务

创建一个 Shell 任务，并在脚本内容中输入 `echo ${dt}`。此时 dt 则为我们需要声明的全局参数。如下图所示：

![global-parameter01](Img_new/new_ui/dev/parameter/global_parameter01.png)

#### 保存工作流，并设置全局参数

全局参数配置方式如下：在工作流定义页面，点击“设置全局”右边的加号，填写对应的变量名称和对应的值，选择相应的参数值类型，保存即可。如下图所示：

![global-parameter02](Img_new/new_ui/dev/parameter/global_parameter02.png)

> 注：这里定义的 dt 参数可以被其它任一节点的局部参数引用。

#### 任务实例查看执行结果

进入任务实例页面，可以通过查看日志，验证任务的执行结果，判断参数是否有效。

![global-parameter03](Img_new/new_ui/dev/parameter/global_parameter03.png)

---

<a id="chapter-21"></a>

## 第 21 章：本地参数

### 作用域

在任务定义页面配置的参数，默认作用域仅限该任务，如果配置了[参数传递](#chapter-23)则可将该参数作用到下游任务中。

### 使用方式

本地参数配置方式如下：在任务定义页面，点击“自定义参数”右边的加号，填写对应的变量名称和对应的值，保存即可。

* 如果要在单个任务中使用参数，请参阅通过自定义参数使用
* 如果要在任务中使用配置参数并在下游任务中使用它们：
  * 如果你只是想要简单使用，且不使用自定义参数, 请参阅 通过 `setValue` 和自定义参数 export 本地参数
  * 如果想要使用自定义参数, 请参阅 通过 `setValue` 和自定义参数 export 本地参数
  * 如果想要使用 Bash 参数, 请参阅 通过 `setValue` 和 Bash 环境变量参数 export 本地参数

### 任务样例

#### 通过自定义参数使用

本样例展示了如何使用本地参数，打印输出当前日期。创建一个 Shell 任务，并编写脚本内容为 `echo ${dt}`。点击配置栏中的**自定义参数**，配置如下图所示：

![local-parameter01](Img_new/new_ui/dev/parameter/local_parameter01.png)

参数说明：

- dt：参数名
- IN：IN 表示局部参数仅能在当前节点使用，OUT 表示局部参数可以向下游传递
- DATE：数据类型，日期
- $[yyyy-MM-dd]：自定义格式的衍生内置参数

保存工作流并运行，查看 Shell 任务输出日志。

![local-parameter02](Img_new/new_ui/dev/parameter/local_parameter02.png)

> 注：本地参数可以在当前任务节点的工作流中，设置其为 OUT 则可以传递给下游的工作流使用，可以参考：[参数传递](#chapter-23)

#### 通过 `setValue` export 本地参数

如果你想简单 export 参数然后在下游任务中使用它们，你可以在你的任务中使用 `setValue`，你可以将参数统一在一个任务中管理。在 Shell 任务中使用语法
`echo '${setValue(set_val=123)}'`(**不要忘记单引号**) 并添加新的 `OUT` 自定义参数来 export 它。

![local-parameter-set-val](Img_new/new_ui/dev/parameter/local_param_set_val.png)

你可以在下游任务中使用语法 `echo '${set_val}'` 在获取设定的值。

#### 通过 `setValue` 和自定义参数 export 本地参数

如果你想用自定义参数而不是常量值来实现参数 export，并下游任务中使用它们，你可以在通过 `setValue` 和 自定义参数实现，当你想改变参数的值时可以直接改变
“自定义参数”模块中的值，这让程序更加容易维护。您可以在 Shell 任务中使用语法 `echo "#{setValue(set_val_param=${val})}"`（**如果你想要将任何
变量赋值给 `setValue`** 请不要忘记使用双引号）并添加新的 `IN` 自定义参数用于输入变量 `val` 和 `OUT` 自定义参数用于 export 参数 `set_val_param`。

![local-parameter-set-val-param](Img_new/new_ui/dev/parameter/local_param_set_val_custom.png)

你可以在下游任务中使用语法 `echo '${set_val_param}'` 在获取设定的值。

#### 通过 `setValue` 和 Bash 环境变量参数 export 本地参数

If you want to export parameters with bash variable instead of constants value, and then use them in downstream tasks, you could use `setValue` in your task, which more flexible such as you can get variable for exists local or HTTP resource. You can use syntax like

如果你想用 bash 变量而不是常量值 export 参数，并在下游任务中使用它们，你可以在通过 `setValue` 和 Bash 变量实现，它更灵活，例如你动态获取现有的本地
或 HTTP 资源获取设定变量。 您可以使用类似的语法

```shell
lines_num=$(wget https://raw.githubusercontent.com/apache/dolphinscheduler/dev/README.md -q -O - | wc -l | xargs)
echo "#{setValue(set_val_var=${lines_num})}"
```

在 Shell 任务中（**如果你想要将任何变量赋值给 `setValue`** 请不要忘记使用双引号）和 `OUT` 自定义参数用于 export 参数 `set_val_var`。
.

![local-parameter-set-val-bash](Img_new/new_ui/dev/parameter/local_param_set_val_bash.png)

你可以在下游任务中使用语法 `echo '${set_val_var}'` 在获取设定的值。

---

<a id="chapter-22"></a>

## 第 22 章：项目级别参数

### 作用域

项目级别参数是针对整个项目下的所有任务节点都有效的参数。

### 使用方式

#### 定义项目级别参数

在项目管理页面，点击项目级别参数，点击创建项目级别参数，填写参数名称和参数值，选择相应的参数值类型。如下图所示：

![project-parameter01](Img_new/new_ui/dev/parameter/project_parameter01.png)

#### 使用项目级别参数

以shell任务为例，在脚本内容中输入`echo ${param}`，其中`param`为上一步创建的项目级别参数。

![project-parameter02](Img_new/new_ui/dev/parameter/project_parameter02.png)

运行该shell任务，在任务实例页面，可以查看任务日志，验证参数是否有效。

![project-parameter03](Img_new/new_ui/dev/parameter/project_parameter03.png)

---

<a id="chapter-23"></a>

## 第 23 章：参数的引用

DolphinScheduler 提供参数间相互引用的能力，包括：本地参数引用全局参数、上下游参数传递。因为有引用的存在，就涉及当参数名相同时，参数的优先级问题，详见[参数优先级](#chapter-24)

### 本地任务引用全局参数

本地任务引用全局参数的前提是，你已经定义了[全局参数](#chapter-20)，使用方式和[本地参数](#chapter-21)中的使用方式类似，但是参数的值需要配置成全局参数中的 key。

### 上游任务传递给下游任务

DolphinScheduler 允许在任务间进行参数传递，目前传递方向仅支持上游单向传递给下游。目前支持这个特性的任务类型有：

* [Shell](#chapter-06)
* [SQL](#chapter-07)
* [Procedure](#chapter-09)
* [Python](#chapter-08)
* [SubWorkflow](#chapter-15)
* [Kubernetes](../docs/docs/zh/guide/task/kubernetes.md)
* [Zeppelin](../docs/docs/zh/guide/task/zeppelin.md)
* [Http](#chapter-10)

当定义上游节点时，如果有需要将该节点的结果传递给有依赖关系的下游节点，需要在【当前节点设置】的【自定义参数】设置一个方向是 OUT 的变量。如果是 SubWorkflow 节点无需在【当前节点设置】中设置变量，需要在子流程的工作流定义中设置一个方向是 OUT 的变量。

上游传递的参数可以在下游节点中被更新，更新方法与[设置参数](#创建-shell-任务并设置参数)相同。

如果定义了同名的传递参数，上游节点的参数将被覆盖。

> 1. 参数传递的行为在3.3.x版本中发生了变化**
>    在旧版本（≤ 3.2.2）中，下游节点B无需配置IN类型局部变量X即可获取上游节点A的OUT类型输出X；
>    新版本（≥ 3.3.0）中修改了局部变量的获取逻辑：只有下游节点B配置了IN类型的局部变量X，才可使用上游节点A的OUT类型输出X。
>    详情参考下文的Node_B 和 Node_mysql 样例
>
> 2. 若节点之间没有依赖关系，则局部参数无法通过上游传递。

#### 任务样例

本样例展示了如何使用参数传递的功能，通过 SHELL 任务来创建本地参数并赋值传递给下游，SQL 任务通过获得上游任务的参数完成查询操作。

##### 创建 SHELL 任务并设置参数

> 用户需要传递参数，在定义 SHELL 脚本时，需要输出格式为 ${setValue(key=value)} 的语句，key 为对应参数的 prop，value 为该参数的值。

创建 Node_A 任务，在自定义参数中添加 output 和 value 参数，并编写如下脚本：

![context-parameter01](Img_new/new_ui/dev/parameter/context_parameter01.png)

参数说明：

- value：方向选择为 IN，并赋值为 66
- output：方向选择为 OUT，通过脚本 `'${setValue(output=1)}'` 赋值，并传递给下游参数

SHELL 节点定义时当日志检测到 ${setValue(output=1)} 的格式时，会将 1 赋值给 output，下游节点便可以直接使用变量 output 的值。同样，您可以在【工作流实例】页面，找到对应的节点实例，便可以查看该变量的值。

创建 Node_B 任务，主要用于测试输出上游任务 Node_A 传递的参数。

在自定义参数中，添加IN类型的 value 参数 和 output 参数

![context-parameter02](Img_new/new_ui/dev/parameter/context_parameter02.png)

##### 创建 SQL 任务并使用参数

完成上述的 SHELL 任务之后，我们可以使用上游所传递的 output 作为 SQL 的查询对象。其中将所查询的 id 重命名为 ID，作为参数输出。

在自定义参数中，添加OUT类型的 ID 参数 和 IN类型的 output 参数

![context-parameter03](Img_new/new_ui/dev/parameter/context_parameter03.png)

> 注：如果 SQL 节点的结果只有一行，一个或多个字段，参数的名字需要和字段名称一致。数据类型可选择为除 LIST 以外的其他类型。变量会选择 SQL 查询结果中的列名中与该变量名称相同的列对应的值。
>
> 如果 SQL 节点的结果为多行，一个或多个字段，参数的名字需要和字段名称一致。数据类型选择为 LIST。获取到 SQL 查询结果后会将对应列转化为 LIST，并将该结果转化为 JSON 后作为对应变量的值。

##### 保存工作流并设置全局参数

点击保存工作流图标，并设置全局参数 output 和 value。

![context-parameter03](Img_new/new_ui/dev/parameter/context_parameter04.png)

##### 查看运行结果

创建完成工作流之后，上线运行该工作流，查看其运行结果。

Node_A 运行结果如下：

![context-log01](Img_new/new_ui/dev/parameter/context_log01.png)

Node_B 运行结果如下：

![context-log02](Img_new/new_ui/dev/parameter/context_log02.png)

Node_mysql 运行结果如下：

![context-log03](Img_new/new_ui/dev/parameter/context_log03.png)

虽然在 Node_A 的脚本中为 output 赋值为 1，但日志中显示的值仍然为 100。但根据[参数优先级](#chapter-24)的原则：`启动参数 > 本地参数 > 上游任务传递的参数 > 全局参数`，在 Node_B 中输出的值为 1。则证明 output 参数参照预期的值在该工作流中传递，并在 Node_mysql 中使用该值完成查询操作。

但是 value 的值却只有在 Node_A 中输出为 66，其原因为 value 的方向选择为 IN，只有当方向为 OUT 时才会被定义为变量输出。

##### Python 任务传递参数

使用 `print('${setValue(key=%s)}' % value)`，DolphinScheduler会捕捉输出中的 `${setValue(key=value}`来进行参数捕捉，从而传递到下游

如
![python_context_param](Img_new/new_ui/dev/parameter/python_context_param.png)

注意： 当变量 value 中含有 `\n` 标识，如 `value = "hello \n world"`， 则需要将 value 进行特殊进行，需要使用 `print('${setValue(key=%s)}' % repr(value))`, 否则参数无法传递到后面的流程。

##### SubWorkflow 任务传递参数

在子流程的工作流定义中定义方向是 OUT 的变量作为输出参数，可以将这些参数传递到子流程节点的下游任务。

在子流程的工作流定义中创建 A 任务，在自定义参数中添加 var1 和 var2 参数，并编写如下脚本：

![context-sub-workflow01](Img_new/new_ui/dev/parameter/context-sub-workflow01.png)

保存 sub-workflow_example1 工作流，设置全局参数 var1。

![context-sub-workflow02](Img_new/new_ui/dev/parameter/context-sub-workflow02.png)

在新的工作流中创建 sub_workflow 任务，使用 sub-workflow_example1 工作流作为子节点。

![context-sub-workflow03](Img_new/new_ui/dev/parameter/context-sub-workflow03.png)

创建一个 shell 任务作为 sub_workflow 任务的下游任务，并编写如下脚本：

![context-sub-workflow04](Img_new/new_ui/dev/parameter/context-sub-workflow04.png)

保存该工作流并运行，下游任务运行结果如下：

![context-sub-workflow05](Img_new/new_ui/dev/parameter/context-sub-workflow05.png)

虽然在 A 任务中输出 var1 和 var2 两个参数，但是工作流定义中只定义了 var1 的 OUT 变量，下游任务成功输出 var1，证明var1 参数参照预期的值在该工作流中传递。

##### Kubernetes 任务传递参数

在Kubernetes任务中不同的程序开发语言可能会采用不同的日志框架，DolphinScheduler为了兼容不同的日志框架，提供了一种通用的日志数据格式，即 `${(key=value)}` 或 `#{(key=value)}`，用户可以在应用程序的终端日志中输出以这种格式的日志数据，key 为对应参数的 prop，value 为该参数的值。DolphinScheduler会捕捉输出日志中的 `${(key=value)}` 和 `#{(key=value)}` 来进行参数捕捉，从而传递到下游。

如下图所示：

![kubernetes_context_param](Img_new/new_ui/dev/parameter/k8s_context_param.png)

另外需要特别注意的是，并非总是可以收集pod日志，如果用户重定向日志输出流，我们既不能收集日志使用，也不能使用输出参数。

##### Zeppelin 任务传递参数

在自定义参数中，添加一个 IN 类型的 input 参数。

如下图所示：

![zeppelin_parameters](Img_new/new_ui/dev/parameter/zeppelin_parameters01.png)

注意：JSON 键名必须用双引号括起来。

---

<a id="chapter-24"></a>

## 第 24 章：参数优先级

DolphinScheduler 中所涉及的参数值的定义可能来自三种类型：

* [项目级别参数](#chapter-22)：在项目管理中定义的项目级别参数
* [全局参数](#chapter-20)：在工作流保存页面定义时定义的变量
* [启动参数](#chapter-25)：在工作流启动页面定义的变量
* [上游任务传递的参数](#chapter-23)：上游任务传递过来的参数
* [本地参数](#chapter-21)：节点的自有变量，用户在“自定义参数”定义的变量，并且用户可以在工作流定义时定义该部分变量的值

因为参数的值存在多个来源，当参数名相同时，就需要会存在参数优先级的问题。DolphinScheduler 参数的优先级从高到低为：`启动参数 > 本地参数 > 上游任务传递的参数 > 全局参数 > 项目级别参数`

在上游任务传递的参数中，由于上游可能存在多个任务向下游传递参数，当上游传递的参数名称相同时：

* 下游节点会优先使用值为非空的参数
* 如果存在多个值为非空的参数，则按照上游任务的完成时间排序，选择完成时间最晚的上游任务对应的参数

### 例子

下面例子向你展示如何使用任务参数传递的优先级问题

1：先以 shell 节点解释第一种情况

![priority-parameter01](Img_new/new_ui/dev/parameter/priority_parameter01.png)

节点 【useParam】可以使用到节点【createParam】中设置的变量。而节点 【useParam】与节点【noUseParam】中并没有依赖关系，所以并不会获取到节点【noUseParam】的变量。上图中只是以 shell 节点作为例子，其他类型节点具有相同的使用规则。

![priority-parameter02](Img_new/new_ui/dev/parameter/priority_parameter02.png)

其中节点【createParam】在使用变量时直接使用即可。另外该节点设置了 "key" 和 "key1" 两个变量，这里用户用定义了一个与上游节点传递的变量名相同的变量 key1，并且赋值为 "12"，但是由于我们设置的优先级的关系，这里的值 "12" 会被使用，最终上游节点设置的变量值会被抛弃。

2：我们再以 sql 节点来解释另外一种情况

![priority-parameter03](Img_new/new_ui/dev/parameter/priority_parameter03.png)

节点【use_create】的定义如下：

![priority-parameter04](Img_new/new_ui/dev/parameter/priority_parameter04.png)

"status" 是当前节点设置的节点的自有变量。但是用户在保存工作流时也同样设置了 "status" 变量（全局参数），并且赋值为 -1。那在该 SQL 执行时，status 的值为优先级更高的 2。抛弃了全局变量中的值。

这里的 "id" 是上游节点设置的变量，用户在节点【createParam1】、节点【createParam2】中设置了相同参数名 "id" 的参数。而节点【use_create】中使用了最先结束的【createParam1】的值。

---

<a id="chapter-25"></a>

## 第 25 章：启动参数

### 作用域

启动参数是针对**整个工作流**的所有任务节点都有效的参数，在工作流启动页面配置。

### 使用方式

启动参数配置方式如下：在启动前参数设置界面，点击“启动参数“下面的加号，填写对应的参数名称和对应的值，选择相应的参数值类型，点击确定，工作流会将启动参数加入全局参数中。

### 任务样例

本样例展示了如何使用启动参数，打印输出不同天的日期。

#### 创建 Shell 任务

创建一个 Shell 任务，并在脚本内容中输入 `echo ${dt}`。此时 dt 则为我们需要声明的启动参数。如下图所示：

![startup-parameter01](Img_new/new_ui/dev/parameter/startup_parameter01.png)

#### 保存工作流，上线运行并设置启动参数

启动参数配置如下图所示：

![startup-parameter02](Img_new/new_ui/dev/parameter/startup_parameter02.png)

> 注：这里定义的 dt 参数可以被其它任一节点的局部参数引用。

#### 任务实例查看执行结果

进入任务实例页面，可以通过查看日志，验证任务的执行结果，判断参数是否有效。

![startup-parameter03](Img_new/new_ui/dev/parameter/startup_parameter03.png)

#### 修改启动参数，再次执行

![startup-parameter04](Img_new/new_ui/dev/parameter/startup_parameter04.png)

#### 任务实例查看执行结果

验证任务执行结果，判断Shell任务是否输出了不同日期。

![startup-parameter05](Img_new/new_ui/dev/parameter/startup_parameter05.png)

---

<a id="chapter-26"></a>

## 第 26 章：如何创建告警插件以及告警组

在 2.0.0 版本中，用户需要创建告警实例，在创建告警实例时，需要选择告警策略，有三个选项，成功发、失败发，以及成功和失败都发。在执行完工作流或任务时，如果触发告警，调用告警实例发送方法会进行逻辑判断，将告警实例与任务状态进行匹配，匹配则执行该告警实例发送逻辑，不匹配则过滤。创建完告警实例后，需要同告警组进行关联，一个告警组可以使用多个告警实例。
告警模块支持场景如下：
<img src="Img_new/alert/alert_scenarios_zh.png">

使用步骤如下：

首先需要进入到安全中心，选择告警组管理，然后点击左侧的告警实例管理，然后创建一个告警实例，然后选择对应的告警插件，填写相关告警参数。

然后选择告警组管理，创建告警组，选择相应的告警实例即可。

> 可以使用`测试发送`功能来验证配置的告警实例是否正确。

![alert-instance01](Img_new/new_ui/dev/alert/alert_instance01.png)
![alert-instance02](Img_new/new_ui/dev/alert/alert_instance02.png)
![alert-instance03](Img_new/new_ui/dev/alert/alert_instance03.png)
![alert-instance04](Img_new/new_ui/dev/alert/alert_instance04.png)

---

<a id="chapter-27"></a>

## 第 27 章：Email

如果需要使用`Email`进行告警，请在告警实例管理中创建告警实例，并选择Email插件。
下面显示了 `Email` 配置示例：:
![alert-email](Img_new/alert/email-alter-setup1-en.png)
![alert-email](Img_new/alert/email-alter-setup2-en.png)
![alert-email](Img_new/alert/email-alter-setup3-en.png)
