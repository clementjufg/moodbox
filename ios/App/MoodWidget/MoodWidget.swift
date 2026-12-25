import SwiftUI
import WidgetKit

struct MoodEntry: TimelineEntry {
    let date: Date
    let mood: Mood
}

/// Un mood par jour, changé à minuit. Tout est calculé sur l'iPhone, sans réseau.
struct MoodProvider: TimelineProvider {
    func placeholder(in context: Context) -> MoodEntry { MoodEntry(date: .now, mood: .of(.now)) }

    func getSnapshot(in context: Context, completion: @escaping (MoodEntry) -> Void) {
        completion(MoodEntry(date: .now, mood: .of(.now)))
    }

    func getTimeline(in context: Context, completion: @escaping (Timeline<MoodEntry>) -> Void) {
        let calendar = Calendar.current, today = calendar.startOfDay(for: .now)
        let days = (0..<7).compactMap { calendar.date(byAdding: .day, value: $0, to: today) }
        completion(Timeline(entries: days.map { MoodEntry(date: $0, mood: .of($0)) }, policy: .atEnd))
    }
}

struct MoodWidgetView: View {
    @Environment(\.widgetFamily) private var family
    let mood: Mood

    var body: some View {
        content
            .widgetURL(mood.url)
            .accessibilityElement(children: .ignore)
            .accessibilityLabel("\(Mood.label): \(mood.title). \(mood.line)")
    }

    @ViewBuilder private var content: some View {
        switch family {
        case .accessoryInline:
            Text("Mood: \(mood.title)")
        case .accessoryRectangular:
            VStack(alignment: .leading, spacing: 1) {
                Text(Mood.label).font(.caption2).opacity(0.8)
                Text(mood.title).font(.headline).lineLimit(2).minimumScaleFactor(0.8)
            }
            .frame(maxWidth: .infinity, alignment: .leading)
            .widgetBackground(.clear)
        case .systemMedium:
            HStack(spacing: 0) {
                GeometryReader { box in Cover(mood: mood).frame(width: box.size.width, height: box.size.height) }
                    .aspectRatio(1, contentMode: .fit)
                    .padding(.vertical, 16)
                    .padding(.leading, 16)
                VStack(alignment: .leading, spacing: 4) {
                    label
                    Spacer(minLength: 0)
                    Text(mood.title).font(.system(size: 20, weight: .bold)).lineLimit(2).minimumScaleFactor(0.8)
                    Text(mood.line).font(.system(size: 12)).lineLimit(3)
                }
                .foregroundStyle(mood.text)
                .padding(.vertical, 16)
                .padding(.trailing, 16)
                .padding(.leading, 16)
                .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading)
            }
            .widgetBackground(mood.background)
        default:
            VStack(alignment: .leading, spacing: 0) {
                label.padding(.horizontal, 14).padding(.top, 14)
                Cover(mood: mood)
                Text(mood.title)
                    .font(.system(size: 17, weight: .bold))
                    .lineLimit(2)
                    .minimumScaleFactor(0.8)
                    .foregroundStyle(mood.text)
                    .padding(.horizontal, 14)
                    .padding(.bottom, 14)
            }
            .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading)
            .widgetBackground(mood.background)
        }
    }

    private var label: some View {
        Text(Mood.label).font(.system(size: 11, weight: .semibold)).foregroundStyle(mood.text)
    }
}

private extension View {
    /// iOS 17 demande un fond déclaré à part ; iOS 16 un fond ordinaire.
    @ViewBuilder func widgetBackground(_ color: Color) -> some View {
        if #available(iOS 17.0, *) { containerBackground(color, for: .widget) } else { background(color) }
    }
}

struct MoodWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "MoodDuJour", provider: MoodProvider()) { MoodWidgetView(mood: $0.mood) }
            .configurationDisplayName(Mood.label)
            .description(Mood.text("Une humeur par jour, à lancer d’un toucher.", "One mood a day, one tap away.", "Un mood al día, a un toque."))
            .supportedFamilies([.systemSmall, .systemMedium, .accessoryRectangular, .accessoryInline])
            .contentMarginsDisabled()
    }
}

@main
struct MoodWidgets: WidgetBundle {
    var body: some Widget { MoodWidget() }
}
